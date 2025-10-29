import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { SyncLoader } from "react-spinners";
import { useMediaQuery } from "react-responsive";

const Interview = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { branch, subject, count } = location.state || {};

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selectedOption, setSelectedOption] = useState(null);
  const [timer, setTimer] = useState(0);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const timerRef = useRef(null);
  const hasFetched = useRef(false); // ✅ Prevent double-fetch

  const isMobile = useMediaQuery({ maxWidth: 768 });

  useEffect(() => {
    if (!branch || !subject || !count) {
      setError("Interview parameters are missing. Please start a new interview.");
      setLoading(false);
      return;
    }

    // ✅ Check if already fetched
    if (hasFetched.current) {
      return;
    }
    hasFetched.current = true;
    
    setTimer(30 * count);

    const fetchQuestions = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/questions/${subject}`, {
          params: { count },
        });
        if (response.data.length === 0) {
          setError(`No questions found for subject: ${subject}`);
        } else {
          setQuestions(response.data);
          setError(null);
        }
      } catch (err) {
        console.error("Error fetching questions:", err);
        setError(err.response?.data?.message || "Failed to fetch questions. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();

    timerRef.current = setInterval(() => {
      setTimer((prevTimer) => {
        if (prevTimer <= 1) {
          clearInterval(timerRef.current);
          handleSubmitInterview();
          return 0;
        }
        return prevTimer - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [branch, subject, count]); // ✅ Removed navigate

  useEffect(() => {
    if (questions.length > 0) {
      const currentQuestionId = questions[currentQuestionIndex]?._id;
      if (answers[currentQuestionId]) {
        setSelectedOption(answers[currentQuestionId].selectedOption);
      } else {
        setSelectedOption(null);
      }
    }
  }, [currentQuestionIndex, questions, answers]);

  const handleOptionSelect = (option) => {
    setSelectedOption(option);
  };

  const handleNext = () => {
    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion) return;

    const newAnswers = {
      ...answers,
      [currentQuestion._id]: {
        question: currentQuestion.question,
        selectedOption: selectedOption,
        correctAnswer: currentQuestion.answer,
        isCorrect: selectedOption === currentQuestion.answer,
      },
    };
    setAnswers(newAnswers);
    setSelectedOption(null);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      handleSubmitInterview(newAnswers);
    }
  };

  const handleQuestionJump = (index) => {
    if (selectedOption !== null) {
      const currentQuestion = questions[currentQuestionIndex];
      const newAnswers = {
        ...answers,
        [currentQuestion._id]: {
          question: currentQuestion.question,
          selectedOption: selectedOption,
          correctAnswer: currentQuestion.answer,
          isCorrect: selectedOption === currentQuestion.answer,
        },
      };
      setAnswers(newAnswers);
    }
    setCurrentQuestionIndex(index);
    setSelectedOption(answers[questions[index]?._id]?.selectedOption || null);
  };
  
  const handleSubmitInterview = (finalAnswers = answers) => {
    clearInterval(timerRef.current);
    const user = JSON.parse(localStorage.getItem("user"));
    const quizResults = {
      username: user?.username,
      branch,
      subject,
      answers: Object.values(finalAnswers),
      score: Object.values(finalAnswers).filter(a => a.isCorrect).length,
      total: questions.length,
      timeTaken: (30 * questions.length) - timer,
    };
    
    localStorage.setItem("quizResults", JSON.stringify(quizResults));
    navigate("/submit-interview");
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <SyncLoader color="#6366F1" loading={true} size={15} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4 text-center">
        <div className="bg-white p-8 rounded-xl shadow-lg border border-red-500 max-w-sm">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-700">{error}</p>
          <button
            onClick={() => navigate("/start-interview")}
            className="mt-6 px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-full transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8 font-sans">
      <div className="max-w-7xl mx-auto h-full flex flex-col md:flex-row gap-6">
        <div className={`md:w-1/4 ${isMobile ? 'order-2 mt-6' : 'order-1'}`}>
          <div className="bg-gray-800 p-6 rounded-2xl shadow-xl sticky top-8">
            <h3 className="text-xl font-bold mb-4 text-center text-indigo-400">Question Navigation</h3>
            <div className="grid grid-cols-5 md:grid-cols-4 gap-4">
              {questions.map((q, index) => {
                const isAnswered = !!answers[q._id];
                const isCurrent = index === currentQuestionIndex;
                const isVisited = index < currentQuestionIndex;
                const buttonClasses = `
                  w-12 h-12 flex items-center justify-center text-lg font-bold rounded-full
                  transition-all duration-300 transform
                  ${isCurrent ? 'bg-indigo-600 text-white shadow-lg scale-110 ring-4 ring-indigo-300' : ''}
                  ${!isCurrent && isAnswered ? 'bg-emerald-500 text-white shadow-md hover:bg-emerald-600' : ''}
                  ${!isCurrent && isVisited && !isAnswered ? 'bg-red-500 text-white shadow-md hover:bg-red-600' : ''}
                  ${!isCurrent && !isVisited && !isAnswered ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : ''}
                `;
                return (
                  <button
                    key={q._id}
                    onClick={() => handleQuestionJump(index)}
                    className={buttonClasses}
                    title={isAnswered ? "Answered" : (isVisited ? "Visited, Not Answered" : "Not Visited")}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-6 flex justify-center items-center">
              <button
                onClick={() => handleSubmitInterview(answers)}
                className="px-6 py-3 bg-red-600 text-white font-bold rounded-full transition-colors hover:bg-red-700 shadow-lg"
              >
                Submit Interview
              </button>
            </div>
          </div>
        </div>

        <div className={`flex-1 ${isMobile ? 'order-1' : 'order-2'}`}>
          <div className="bg-gray-800 shadow-2xl rounded-3xl p-8 sm:p-12 w-full transform transition-transform duration-500 ease-in-out hover:scale-[1.01]">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
              <h2 className="text-xl sm:text-3xl font-extrabold text-indigo-400">
                Interview
              </h2>
              <span className="text-xl sm:text-2xl font-bold text-indigo-200 bg-indigo-600 px-4 py-2 rounded-full shadow-inner">
                {formatTime(timer)}
              </span>
            </div>

            {currentQuestion && (
              <div className="space-y-8">
                <div className="bg-gray-700 p-6 rounded-2xl shadow-inner border border-gray-600">
                  <p className="text-xl sm:text-2xl font-semibold text-gray-100 leading-relaxed">
                    <span className="text-indigo-400 font-bold">
                      Question {currentQuestionIndex + 1} of {questions.length}:
                    </span>{" "}
                    {currentQuestion.question}
                  </p>
                </div>

                <div className="space-y-4">
                  {currentQuestion.options.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => handleOptionSelect(option)}
                      className={`w-full text-left py-4 px-6 rounded-xl font-medium text-lg transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-indigo-300
                        ${
                          selectedOption === option
                            ? "bg-indigo-500 text-white shadow-xl scale-[1.02]"
                            : "bg-gray-700 text-gray-200 border-2 border-gray-600 hover:bg-gray-600"
                        }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>

                <div className="flex justify-end mt-8">
                  <button
                    onClick={handleNext}
                    disabled={!selectedOption}
                    className={`px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105 ${
                      selectedOption
                        ? "bg-indigo-600 text-white shadow-lg hover:bg-indigo-700"
                        : "bg-gray-600 text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    {currentQuestionIndex < questions.length - 1 ? "Next Question" : "Submit Interview"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {showErrorModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-70 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-xl p-8 max-w-sm w-full text-center shadow-lg border border-red-500">
            <h3 className="text-2xl font-bold text-red-500 mb-4">Invalid Selection</h3>
            <p className="text-gray-300 mb-6">Please select an option before moving to the next question.</p>
            <button
              onClick={() => setShowErrorModal(false)}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-full transition-colors"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Interview;