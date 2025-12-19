import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function VotePoll() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [poll, setPoll] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [error, setError] = useState('');
  const [hasVoted, setHasVoted] = useState(false);

  // Get or create session ID
  const getSessionId = () => {
    let sessionId = sessionStorage.getItem('pollSessionId');
    if (!sessionId) {
      sessionId = 'session_' + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('pollSessionId', sessionId);
    }
    return sessionId;
  };

  useEffect(() => {
    fetchPoll();
  }, [id]);

  const fetchPoll = async () => {
    try {
      const response = await axios.get(`${API_URL}/polls/${id}`);
      setPoll(response.data);

      // Check if user already voted
      const sessionId = getSessionId();
      const voteCheckResponse = await axios.get(`${API_URL}/polls/${id}/check-vote/${sessionId}`);
      setHasVoted(voteCheckResponse.data.hasVoted);

      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load poll');
      setLoading(false);
    }
  };

  const handleOptionChange = (optionId) => {
    if (!poll) return;

    if (poll.allowMultiple) {
      // Multiple selection
      if (selectedOptions.includes(optionId)) {
        setSelectedOptions(selectedOptions.filter(id => id !== optionId));
      } else {
        setSelectedOptions([...selectedOptions, optionId]);
      }
    } else {
      // Single selection
      setSelectedOptions([optionId]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (selectedOptions.length === 0) {
      setError('Please select at least one option');
      return;
    }

    setVoting(true);

    try {
      const sessionId = getSessionId();
      await axios.post(`${API_URL}/polls/${id}/vote`, {
        selectedOptions,
        sessionId
      });

      // Redirect to results page
      navigate(`/poll/${id}/results`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit vote');
      setVoting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading poll...</div>
      </div>
    );
  }

  if (error && !poll) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  const isActive = poll && !poll.closed && !poll.expired;

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">
            {poll.question}
          </h1>

          {/* Poll Status */}
          <div className="text-center mb-6">
            {poll.expired && (
              <span className="inline-block bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium">
                Expired
              </span>
            )}
            {poll.closed && !poll.expired && (
              <span className="inline-block bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                Closed
              </span>
            )}
            {isActive && !hasVoted && (
              <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                Active
              </span>
            )}
            {hasVoted && (
              <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                You've already voted
              </span>
            )}
          </div>

          {hasVoted ? (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg text-center">
                You have already voted in this poll
              </div>
              <button
                onClick={() => navigate(`/poll/${id}/results`)}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
              >
                View Results
              </button>
            </div>
          ) : !isActive ? (
            <div className="space-y-4">
              <div className="bg-gray-50 border border-gray-200 text-gray-700 px-4 py-3 rounded-lg text-center">
                This poll is no longer accepting votes
              </div>
              <button
                onClick={() => navigate(`/poll/${id}/results`)}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
              >
                View Results
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-3">
                {poll.options.map((option) => (
                  <label
                    key={option.id}
                    className="flex items-center gap-3 p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition"
                  >
                    <input
                      type={poll.allowMultiple ? 'checkbox' : 'radio'}
                      name="pollOption"
                      checked={selectedOptions.includes(option.id)}
                      onChange={() => handleOptionChange(option.id)}
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="flex-1 text-gray-800">{option.text}</span>
                  </label>
                ))}
              </div>

              <div className="text-sm text-gray-500 text-center">
                {poll.allowMultiple ? 'You can select multiple options' : 'Select one option'}
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={voting}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:bg-blue-300 disabled:cursor-not-allowed"
              >
                {voting ? 'Submitting...' : 'Submit Vote'}
              </button>
            </form>
          )}

          <button
            onClick={() => navigate('/')}
            className="w-full mt-4 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition font-medium"
          >
            Create New Poll
          </button>
        </div>
      </div>
    </div>
  );
}

export default VotePoll;
