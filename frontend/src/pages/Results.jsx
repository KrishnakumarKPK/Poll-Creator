import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function Results() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [poll, setPoll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchResults();
  }, [id]);

  const fetchResults = async () => {
    try {
      const response = await axios.get(`${API_URL}/polls/${id}`);
      setPoll(response.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load results');
      setLoading(false);
    }
  };

  const calculatePercentage = (votes, total) => {
    if (total === 0) return 0;
    return ((votes / total) * 100).toFixed(1);
  };

  const copyShareLink = () => {
    const link = `${window.location.origin}/poll/${id}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading results...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">
            Poll Results
          </h1>

          <h2 className="text-xl text-center mb-6 text-gray-600">
            {poll.question}
          </h2>

          {/* Poll Status */}
          <div className="text-center mb-6">
            {poll.expired && (
              <span className="inline-block bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium mr-2">
                Expired
              </span>
            )}
            {poll.closed && !poll.expired && (
              <span className="inline-block bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium mr-2">
                Closed
              </span>
            )}
            {poll.isActive && (
              <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium mr-2">
                Active
              </span>
            )}
          </div>

          {/* Total Votes */}
          <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg text-center mb-6">
            <span className="font-semibold">Total Votes:</span> {poll.totalVotes}
          </div>

          {/* Results */}
          <div className="space-y-4 mb-6">
            {poll.options.map((option) => {
              const percentage = calculatePercentage(option.votes, poll.totalVotes);
              return (
                <div key={option.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-800">{option.text}</span>
                    <span className="text-sm text-gray-600">
                      {option.votes} votes ({percentage}%)
                    </span>
                  </div>
                  {/* Progress Bar */}
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          {poll.totalVotes === 0 && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg text-center mb-6">
              No votes yet. Be the first to vote!
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={copyShareLink}
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-semibold"
            >
              {copied ? '✓ Link Copied!' : '📋 Copy Share Link'}
            </button>

            {poll.isActive && (
              <button
                onClick={() => navigate(`/poll/${id}`)}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
              >
                Vote in This Poll
              </button>
            )}

            <button
              onClick={() => navigate('/')}
              className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition font-medium"
            >
              Create New Poll
            </button>

            <button
              onClick={fetchResults}
              className="w-full bg-purple-100 text-purple-700 py-2 rounded-lg hover:bg-purple-200 transition font-medium"
            >
              🔄 Refresh Results
            </button>
          </div>

          {/* Poll Info */}
          <div className="mt-6 pt-6 border-t border-gray-200 text-sm text-gray-500 text-center">
            <p>Created: {new Date(poll.createdAt).toLocaleString()}</p>
            {poll.expiryDate && (
              <p>Expires: {new Date(poll.expiryDate).toLocaleString()}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Results;
