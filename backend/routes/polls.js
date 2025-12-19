import express from 'express';
import { randomUUID } from 'crypto';

const router = express.Router();

// In-memory storage
const polls = {};
const votes = {}; // Track votes by sessionId

// Helper function to check if poll is expired
const isPollExpired = (poll) => {
  if (!poll.expiryDate) return false;
  return new Date() > new Date(poll.expiryDate);
};

// Create a new poll
router.post('/', (req, res) => {
  try {
    const { question, options, allowMultiple, expiryDate } = req.body;

    // Validation
    if (!question || !options || options.length < 2) {
      return res.status(400).json({ 
        error: 'Poll must have a question and at least 2 options' 
      });
    }

    const pollId = `poll_${randomUUID().substring(0, 8)}`;
    const poll = {
      id: pollId,
      question,
      options: options.map((option, index) => ({
        id: `opt_${index + 1}`,
        text: option,
        votes: 0
      })),
      allowMultiple: allowMultiple || false,
      expiryDate: expiryDate || null,
      closed: false,
      createdAt: new Date().toISOString(),
      totalVotes: 0
    };

    polls[pollId] = poll;
    votes[pollId] = {}; // Initialize votes tracking for this poll

    // Generate share URL
    const shareUrl = `/poll/${pollId}`;

    res.status(201).json({
      id: pollId,
      question: poll.question,
      options: poll.options,
      allowMultiple: poll.allowMultiple,
      createdAt: poll.createdAt,
      expiresAt: poll.expiryDate,
      shareUrl,
      totalVotes: poll.totalVotes
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create poll' });
  }
});

// Get poll by ID
router.get('/:id', (req, res) => {
  try {
    const poll = polls[req.params.id];
    
    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    // Check if expired
    const expired = isPollExpired(poll);
    
    // Calculate percentages for each option
    const optionsWithPercentage = poll.options.map(option => ({
      ...option,
      percentage: poll.totalVotes > 0 
        ? Math.round((option.votes / poll.totalVotes) * 100) 
        : 0
    }));
    
    res.json({ 
      id: poll.id,
      question: poll.question,
      options: optionsWithPercentage,
      allowMultiple: poll.allowMultiple,
      totalVotes: poll.totalVotes,
      createdAt: poll.createdAt,
      expiresAt: poll.expiryDate,
      closed: poll.closed,
      expired,
      isActive: !poll.closed && !expired
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch poll' });
  }
});

// Submit a vote
router.post('/:id/vote', (req, res) => {
  try {
    const { selectedOptions, sessionId } = req.body;
    const pollId = req.params.id;
    const poll = polls[pollId];

    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    // Check if poll is closed or expired
    if (poll.closed || isPollExpired(poll)) {
      return res.status(400).json({ error: 'This poll is no longer accepting votes' });
    }

    // Check if user already voted
    if (votes[pollId][sessionId]) {
      return res.status(400).json({ error: 'You have already voted in this poll' });
    }

    // Validate vote
    if (!selectedOptions || selectedOptions.length === 0) {
      return res.status(400).json({ error: 'Please select at least one option' });
    }

    if (!poll.allowMultiple && selectedOptions.length > 1) {
      return res.status(400).json({ error: 'This poll only allows single selection' });
    }

    // Record the vote
    selectedOptions.forEach(optionId => {
      const option = poll.options.find(opt => opt.id === optionId);
      if (option) {
        option.votes++;
      }
    });

    poll.totalVotes++;
    votes[pollId][sessionId] = selectedOptions;

    // Calculate percentages
    const optionsWithPercentage = poll.options.map(option => ({
      ...option,
      percentage: poll.totalVotes > 0 
        ? Math.round((option.votes / poll.totalVotes) * 100) 
        : 0
    }));

    res.json({ 
      success: true,
      poll: {
        id: poll.id,
        question: poll.question,
        options: optionsWithPercentage,
        totalVotes: poll.totalVotes
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to record vote' });
  }
});

// Close a poll
router.post('/:id/close', (req, res) => {
  try {
    const poll = polls[req.params.id];
    
    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    poll.closed = true;
    
    res.json({ 
      message: 'Poll closed successfully',
      poll 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to close poll' });
  }
});

// Check if user has voted (optional endpoint)
router.get('/:id/check-vote/:sessionId', (req, res) => {
  try {
    const { id, sessionId } = req.params;
    const hasVoted = votes[id] && votes[id][sessionId] !== undefined;
    
    res.json({ hasVoted });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check vote status' });
  }
});

export default router;
