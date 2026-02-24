import React, { useState, useEffect } from 'react';
import Styles from './dashboard.module.css';
import axios from 'axios';

function Dashboard() {
  const [selectedTab, setSelectedTab] = useState('Dashboard');
  const [showModal, setShowModal] = useState(false);
  const [quizType, setQuizType] = useState('');
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [showPollModal, setShowPollModal] = useState(false);
  const [quizzes, setQuizzes] = useState([]);
  const [questions, setQuestions] = useState([{ text: '', timer: 'Off', options: ['', ''] }]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [optionType, setOptionType] = useState('Text'); // State for option type
  const [options, setOptions] = useState(['', '']); // State for options, initially two
  const [initialData, setInitialData] = useState({ quizName: ''});
  const [correctAnswers, setCorrectAnswers] = useState([]); // Track correct answers




  useEffect(() => {
    const fetchQuizzes = async () => {
      const email = localStorage.getItem('useremail');

      if (email) {
        try {
          const response = await axios.get('http://localhost:7000/api/user-quizzes', {
            params: { email }
          });

          if (response.status === 200) {
            setQuizzes(response.data.quizzes);
          } else {
            console.error('Error fetching quizzes:', response.data.message);
          }
        } catch (error) {
          console.error('Error fetching quizzes:', error.message);
        }
      }
    };

    fetchQuizzes();
  }, []);


  const renderContent = () => {
    switch (selectedTab) {
      case 'Dashboard':
        return (
          <div>
            <div className={Styles.dashboardContent}>
              <div className={Styles.infoBox}>Quiz Created</div>
              <div className={Styles.infoBox}>Questions Created</div>
              <div className={Styles.infoBox}>Total Impressions</div>
            </div>
            <h2 className={Styles.trendingHeading}>Trending Quizzes</h2>
            <div className={Styles.quizzesGrid}>
              {quizzes.length === 0 ? (
                <p>No quizzes available</p>
              ) : (
                quizzes.map((quiz, index) => (
                  <div key={index} className={Styles.quizItem}>
                    {quiz.quizName} {/* Access the quizName property */}
                  </div>
                ))
              )}
            </div>
          </div>
        );
      case 'Analytics':
        return <div>Analytics Content</div>;
      case 'Create Quiz':
        return null; // Return null since Create Quiz content is in the modal
      default:
        return null;
    }
  };
  

  const handleTabClick = (tab) => {
    if (tab === 'Create Quiz') {
      setShowModal(true);
    } else {
      setSelectedTab(tab);
    }
  };

  const handleQuizTypeSelection = (type) => {
    setQuizType(type);
  };

  const resetQuestions = () => {
    setQuestions([{ text: '', timer: 'Off' }]); // Reset to a single empty question
    setCurrentQuestionIndex(0); // Start from the first question
    setOptionType('Text'); // Reset option type to 'Text'
    setOptions(['', '']); // Reset options to two empty strings
  };

  const handleContinue = () => {
    const quizName = document.getElementById('quizname').value;
    setInitialData({ quizName });
    resetQuestions(); // Reset questions before showing the modal
    setShowModal(false);
    if (quizType === 'Q&A') {
      setShowQuestionModal(true);
    } else if (quizType === 'Poll') {
      setShowPollModal(true);
    }
  };


  const handleCorrectAnswerChange = (index) => {
    const updatedCorrectAnswers = [...correctAnswers];
    updatedCorrectAnswers[currentQuestionIndex] = index;
    setCorrectAnswers(updatedCorrectAnswers);
  };
  

  const createpollquiz = async () => {
    if (quizType === 'Q&A' || quizType === 'Poll') {
      const useremail = localStorage.getItem('useremail');
      const finalData = {
        useremail,
        quizName: initialData.quizName,
        optionType,
        questions: questions.map((question, qIndex) => ({
          questionText: quizType === 'Q&A' ? question.text : undefined,
          text: quizType === 'Poll' ? question.text : undefined,
          timer: question.timer,
          answers: quizType === 'Q&A' 
            ? question.options.map((option, oIndex) => {
                const answer = {};
                if (optionType === 'Text') {
                  answer.text = option;
                } else if (optionType === 'Text and Image') {
                  answer.text = option.text;
                  answer.imageUrl = option.image;
                } else if (optionType === 'Image') {
                  answer.imageUrl = option;
                }
                answer.isCorrect = correctAnswers[qIndex] === oIndex;
                return answer;
              })
            : undefined,
          options: quizType === 'Poll'
            ? question.options.map((option) => {
                if (optionType === 'Text') {
                  return { text: option };
                } else if (optionType === 'Text and Image') {
                  return { text: option.text, imageUrl: option.image };
                } else {
                  return { imageUrl: option };
                }
              })
            : undefined,
        })),
      };
  
      console.log(finalData);
  
      try {
        const endpoint = quizType === 'Q&A' ? 'qaQuiz' : 'polls';
        const response = await axios.post(`http://localhost:7000/api/${endpoint}`, finalData, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
  
        if (response.status === 201) {
          console.log(`${quizType} created successfully:`, response.data);
          setShowQuestionModal(false);
          setShowPollModal(false);
  
          // Add the new quiz to the quizzes array
          setQuizzes([...quizzes, { quizName: initialData.quizName }]); // Assuming the API returns the created quiz
  
        } else {
          console.error(`Error creating ${quizType}:`, response.data.message);
        }
      } catch (error) {
        console.error(`Error creating ${quizType}:`, error.message);
      }
    }
  };
  
  const closeModal = () => {
    setShowModal(false);
    setShowQuestionModal(false);
    setShowPollModal(false); // Close Poll modal
  };

  const addQuestion = () => {
    if (questions.length < 5) {
      setQuestions([
        ...questions,
        { text: '', timer: 'Off', options: ['', ''] },
      ]);
      setCurrentQuestionIndex(questions.length);
      setOptions(['', '']); // Reset options for the new question
    }
  };
  
  const handleQuestionChange = (index) => {
    setCurrentQuestionIndex(index);
    // If options are not defined for the selected question, initialize them
    if (!questions[index].options) {
      const updatedQuestions = [...questions];
      updatedQuestions[index].options = ['', ''];
      setQuestions(updatedQuestions);
    }
    setOptions(questions[index].options);
  };
  

  const handleQuestionTextChange = (index, text) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index].text = text;
    setQuestions(updatedQuestions);
  };

  const handleTimerChange = (index, timer) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index].timer = timer;
    setQuestions(updatedQuestions);
  };

  const renderQuestionNumbers = () => (
    <div className={Styles.questionNumbers}>
      {questions.map((_, index) => (
        <div key={index} className={Styles.questionNumberItem}>
          <button
            className={currentQuestionIndex === index ? Styles.activeQuestion : ''}
            onClick={() => handleQuestionChange(index)}
          >
            {index + 1}
          </button>
          {index === questions.length - 1 && questions.length < 5 && (
            <button className={Styles.addButton} onClick={addQuestion}>
              +
            </button>
          )}
        </div>
      ))}
    </div>
  );

  const handleOptionTypeSelection = (type) => {
    setOptionType(type);
    
    // Reset options to default empty fields based on the selected type
    if (type === 'Text' || type === 'Image') {
      setOptions(['', '']);
    } else if (type === 'Text and Image') {
      setOptions([{ text: '', image: '' }, { text: '', image: '' }]);
    }
  };

  const renderOptionTypeSelection = () => (
    <div className={Styles.optionType}>
      <h3>Option Type:</h3>
      <div className={Styles.optionTypeOptions}>
        <button
          className={optionType === 'Text' ? Styles.selectedOption : ''}
          onClick={() => handleOptionTypeSelection('Text')}
          disabled={questions.length > 1} // Disable changing after the first question
        >
          Text
        </button>
        <button
          className={optionType === 'Image' ? Styles.selectedOption : ''}
          onClick={() => handleOptionTypeSelection('Image')}
          disabled={questions.length > 1} // Disable changing after the first question
        >
          Image
        </button>
        <button
          className={optionType === 'Text and Image' ? Styles.selectedOption : ''}
          onClick={() => handleOptionTypeSelection('Text and Image')}
          disabled={questions.length > 1} // Disable changing after the first question
        >
          Text and Image
        </button>
      </div>
    </div>
  );

  const handleOptionChange = (index, value, field = 'text') => {
    const updatedQuestions = [...questions];
  
    if (!updatedQuestions[currentQuestionIndex].options) {
      updatedQuestions[currentQuestionIndex].options = [];
    }
  
    if (optionType === 'Text and Image') {
      updatedQuestions[currentQuestionIndex].options[index] = {
        ...updatedQuestions[currentQuestionIndex].options[index],
        [field]: value,
      };
    } else {
      updatedQuestions[currentQuestionIndex].options[index] = value;
    }
  
    setQuestions(updatedQuestions);
    setOptions(updatedQuestions[currentQuestionIndex].options);
  };
  
  
  const addOption = () => {
    if (options.length < 4) {
      if (optionType === 'Text and Image') {
        setOptions([...options, { text: '', image: '' }]);
      } else {
        setOptions([...options, '']);
      }
    }
  };

  const removeOption = (index) => {
    if (options.length > 2) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
    }
  };

  const renderOptions = () => {
    const renderOptionInput = (option, index) => {
      switch (optionType) {
        case 'Text':
          return (
            <label>
              Option {index + 1}:
              <input
                type="text"
                placeholder="Enter text"
                value={option}
                onChange={(e) => handleOptionChange(index, e.target.value)}
              />
            </label>
          );
        case 'Image':
          return (
            <label>
              Option {index + 1}:
              <input
                type="text"
                placeholder="Enter image URL"
                value={option}
                onChange={(e) => handleOptionChange(index, e.target.value)}
              />
            </label>
          );
        case 'Text and Image':
          return (
            <>
              <label>
                Option {index + 1}:
                <input
                  type="text"
                  placeholder="Enter text"
                  value={option.text}
                  onChange={(e) => handleOptionChange(index, e.target.value, 'text')}
                />
              </label>
              <label>
                <input
                  type="text"
                  placeholder="Enter image URL"
                  value={option.image}
                  onChange={(e) => handleOptionChange(index, e.target.value, 'image')}
                />
              </label>
            </>
          );
        default:
          return null;
      }
    };
  
    return (
      <div className={Styles.options}>
        {options.map((option, index) => (
          <div key={index} className={Styles.optionItem}>
            {quizType === 'Q&A' && (
              <input
                type="radio"
                name={`correct-answer-${currentQuestionIndex}`}
                checked={correctAnswers[currentQuestionIndex] === index}
                onChange={() => handleCorrectAnswerChange(index)}
              />
            )}
            {renderOptionInput(option, index)}
            {index >= 2 && (
              <button
                className={Styles.deleteButton}
                onClick={() => removeOption(index)}
              >
                Delete
              </button>
            )}
          </div>
        ))}
        {options.length < 4 && (
          <button className={Styles.addOptionButton} onClick={addOption}>
            Add Option
          </button>
        )}
      </div>
    );
  };
  

  const renderTimerSettings = () => (
    <div className={Styles.timerSettings}>
      <h3>Timer:</h3>
      <div className={Styles.timerOptions}>
        <button
          className={questions[currentQuestionIndex].timer === 'Off' ? Styles.selectedTimer : ''}
          onClick={() => handleTimerChange(currentQuestionIndex, 'Off')}
        >
          Off
        </button>
        <button
          className={questions[currentQuestionIndex].timer === '5 sec' ? Styles.selectedTimer : ''}
          onClick={() => handleTimerChange(currentQuestionIndex, '5 sec')}
        >
          5 sec
        </button>
        <button
          className={questions[currentQuestionIndex].timer === '10 sec' ? Styles.selectedTimer : ''}
          onClick={() => handleTimerChange(currentQuestionIndex, '10 sec')}
        >
          10 sec
        </button>
      </div>
    </div>
  );

  return (
    <div className={Styles.dashboard}>
      <div className={Styles.leftdash}>
        <div className={Styles.leftheading}>
          <h2 className={Styles.color}>QUIZZIE</h2>
        </div>

        <div className={Styles.switiingleft}>
          <p onClick={() => handleTabClick('Dashboard')}>Dashboard</p>
          <p onClick={() => handleTabClick('Analytics')}>Analytics</p>
          <p onClick={() => handleTabClick('Create Quiz')}>Create Quiz</p>
        </div>

        <div className={Styles.logout}>
          <hr className={Styles.logoutLine} />
          <div className={Styles.logoutbtn}>
            <p>LOGOUT</p>
          </div>
        </div>
      </div>
      <div className={Styles.rightdash}>
        {renderContent()}
      </div>

      {showModal && (
        <div className={Styles.modal}>
          <div className={Styles.modalContent}>
            <h2>Create Quiz</h2>
            <label htmlFor='quizname'>
              Quiz Name:
              <input type="text" id='quizname' name='quizname' required />
            </label>
            <h3>Quiz Type</h3>
            <div className={Styles.quizTypeOptions}>
              <button
                className={quizType === 'Q&A' ? Styles.selectedOption : ''}
                onClick={() => handleQuizTypeSelection('Q&A')}
              >
                Q&A
              </button>
              <button
                className={quizType === 'Poll' ? Styles.selectedOption : ''}
                onClick={() => handleQuizTypeSelection('Poll')}
              >
                Poll
              </button>
            </div>
            <div className={Styles.modalActions}>
              <button onClick={closeModal}>Cancel</button>
              <button onClick={handleContinue}>Continue</button>
            </div>
          </div>
        </div>
      )}

      {showQuestionModal && (
        <div className={Styles.modal}>
          <div className={Styles.modalContent}>
            <h2>Q&A - Create Questions</h2>
            {renderQuestionNumbers()}
            <div className={Styles.questionItem}>
              Question {currentQuestionIndex + 1}:
              <input
                type="text"
                value={questions[currentQuestionIndex].text}
                onChange={(e) => handleQuestionTextChange(currentQuestionIndex, e.target.value)}
              />
            </div>
            {renderOptionTypeSelection()}
            {renderOptions()}
            {renderTimerSettings()} {/* Add timer settings for Q&A */}
            <div className={Styles.modalActions}>
              <button onClick={closeModal}>Cancel</button>
              <button onClick={createpollquiz}>Create Quiz</button>
            </div>
          </div>
        </div>
      )}

      {showPollModal && (
        <div className={Styles.modal}>
          <div className={Styles.modalContent}>
            <h2>Poll - Create Questions</h2>
            {renderQuestionNumbers()}
            <label>
              Poll Question {currentQuestionIndex + 1}:
              <input
                type="text"
                value={questions[currentQuestionIndex].text}
                onChange={(e) => handleQuestionTextChange(currentQuestionIndex, e.target.value)}
              />
            </label>
            {renderOptionTypeSelection()}
            {renderOptions()}
            <div className={Styles.modalActions}>
              <button onClick={closeModal}>Cancel</button>
              <button onClick={createpollquiz}>Create Quiz</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
