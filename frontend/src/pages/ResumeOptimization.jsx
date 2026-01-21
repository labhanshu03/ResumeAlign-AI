import React, { useState, useContext } from 'react';
import { userDataContext } from '../context/UserContext.jsx';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function ResumeOptimization() {
    const { userData, serverUrl, setUserData } = useContext(userDataContext);
    const navigate = useNavigate();
    const [jobDescription, setJobDescription] = useState('');
    const [resume, setResume] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const [timer, setTimer] = useState(70); // 1 minute 10 seconds = 70 seconds
    const [showTimer, setShowTimer] = useState(false);

    const handleLogout = async () => {
        try {
            await axios.post(`${serverUrl}/api/auth/logout`, {}, { withCredentials: true });
            setUserData(null);
            navigate('/signin');
        } catch (error) {
            console.error('Logout error:', error);
            setUserData(null);
            navigate('/signin');
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const startTimer = () => {
        setShowTimer(true);
        setTimer(70); // Reset to 1:10 (70 seconds)

        const interval = setInterval(() => {
            setTimer(prevTimer => {
                if (prevTimer <= 1) {
                    clearInterval(interval);
                    setShowTimer(false);
                    return 0;
                }
                return prevTimer - 1;
            });
        }, 1000);

        // Store interval ID to clear it when response is received
        return interval;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!jobDescription.trim() || !resume.trim()) {
            setError('Both job description and resume are required');
            return;
        }

        setLoading(true);
        setError('');
        setResult(null);

        // Start the timer
        const timerInterval = startTimer();

        try {
            const response = await axios.post(
                `${serverUrl}/api/user/optimize-resume`,
                {
                    jobDescription: jobDescription.trim(),
                    resume: resume.trim()
                },
                { withCredentials: true }
            );

            setResult(response.data);
        } catch (error) {
            console.error('Error optimizing resume:', error);
            setError(error.response?.data?.message || 'Error optimizing resume. Please try again.');
        } finally {
            setLoading(false);
            // Clear the timer when response is received
            if (timerInterval) {
                clearInterval(timerInterval);
            }
            setShowTimer(false);
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        // You could add a toast notification here
    };

    return (
        <div className='w-full min-h-screen bg-gradient-to-t from-[black] to-[#02023d] p-4'>
            <div className='max-w-6xl mx-auto'>
                {/* Header */}
                <div className='flex justify-between items-center mb-8'>
                    <h1 className='text-white text-3xl font-bold'>Optimize your Resume according to Job Description</h1>
                    <button
                        onClick={handleLogout}
                        className='px-6 py-3 bg-red-600 text-white font-semibold rounded-full hover:bg-red-700 transition-colors'
                    >
                        Logout
                    </button>
                </div>

                {/* Input Form */}
                <div className='grid md:grid-cols-2 gap-6 mb-8'>
                    <div className='bg-white/10 backdrop-blur-sm rounded-lg p-6'>
                        <h2 className='text-white text-xl font-semibold mb-4'>Job Description</h2>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            placeholder='Paste the job description here...'
                            className='w-full h-64 p-4 rounded-lg bg-white text-black resize-none focus:outline-none focus:ring-2 focus:ring-blue-500'
                        />
                    </div>

                    <div className='bg-white/10 backdrop-blur-sm rounded-lg p-6'>
                        <h2 className='text-white text-xl font-semibold mb-4'>Resume (Overleaf Code)</h2>
                        <textarea
                            value={resume}
                            onChange={(e) => setResume(e.target.value)}
                            placeholder='Paste your resume Overleaf LaTeX code here...'
                            className='w-full h-64 p-4 rounded-lg bg-white text-black resize-none focus:outline-none focus:ring-2 focus:ring-blue-500'
                        />
                    </div>
                </div>

                {/* Submit Button */}
                <div className='text-center mb-8'>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className='px-8 py-4 bg-blue-600 text-white font-semibold rounded-full hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors text-lg'
                    >
                        {loading ? 'Optimizing Resume...' : 'Optimize Resume'}
                    </button>

                    {/* Timer Display */}
                    {showTimer && (
                        <div className='mt-4'>
                            <div className='inline-flex items-center px-4 py-2 bg-yellow-100 border border-yellow-300 rounded-full'>
                                <div className='w-4 h-4 bg-yellow-500 rounded-full mr-2 animate-pulse'></div>
                                <span className='text-yellow-800 font-semibold text-lg'>
                                    Optimizing... {formatTime(timer)}
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <div className='bg-red-500/20 border border-red-500 text-red-100 p-4 rounded-lg mb-8'>
                        {error}
                    </div>
                )}

                {/* Results */}
                {result && (
                    <div className='space-y-6'>
                        {/* Optimized Resume */}
                        <div className='bg-white/10 backdrop-blur-sm rounded-lg p-6'>
                            <div className='flex justify-between items-center mb-4'>
                                <h2 className='text-white text-2xl font-semibold'>Optimized Resume Code</h2>
                                <button
                                    onClick={() => copyToClipboard(result.optimizedResume)}
                                    className='px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors'
                                >
                                    Copy Code
                                </button>
                            </div>
                            <pre className='bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm whitespace-pre-wrap'>
                                {result.optimizedResume}
                            </pre>
                        </div>

                        {/* Expected Questions */}
                        <div className='bg-white/10 backdrop-blur-sm rounded-lg p-6'>
                            <h2 className='text-white text-2xl font-semibold mb-4'>Expected Interview Questions & Answers</h2>
                            <div className='space-y-4'>
                                {result.questions.map((item, index) => (
                                    <QuestionAnswerCard
                                        key={index}
                                        question={item.question}
                                        answer={item.answer}
                                        index={index + 1}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function QuestionAnswerCard({ question, answer, index }) {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className='bg-white/5 rounded-lg p-4 border border-white/20'>
            <div
                className='flex justify-between items-center cursor-pointer'
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <h3 className='text-white font-medium text-lg'>
                    {index}. {question}
                </h3>
                <span className='text-white text-xl'>
                    {isExpanded ? '−' : '+'}
                </span>
            </div>

            {isExpanded && (
                <div className='mt-4 pt-4 border-t border-white/20'>
                    <p className='text-gray-200 leading-relaxed whitespace-pre-wrap'>
                        {answer}
                    </p>
                </div>
            )}
        </div>
    );
}

export default ResumeOptimization;
