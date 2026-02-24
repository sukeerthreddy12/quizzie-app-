const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const cors = require('cors'); // Import cors package
const app = express();
const port = 7000;
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const env = require('dotenv');

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// MongoDB connection
mongoose.connect('mongodb+srv://sukeerthreddyoff:2003@cluster01234.w8b53.mongodb.net/', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('Connected to MongoDB');
}).catch((error) => {
  console.error('Error connecting to MongoDB:', error);
});

// Use CORS middleware
app.use(cors());

app.get('/', (req, res) => {
  res.send('Hello World!');
});



// generation of auth token //

env.config();
const generateAuthToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '120h' }); // Change expiresIn as per your requirement
};


 // Middleware to verify JWT token //

const verifyToken = (req, res, next) => {
  const token = localStorage.getItem('authToken'); // Retrieve the token from local storage
  
    if (!token) {
      return res.status(401).json({ error: 'Access Denied: No token provided' });
    }
  
    try {
      const verified = jwt.verify(token, process.env.JWT_SECRET);
      req.user = verified;
      next(); // Continue to the next middleware or route handler
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Session expired, please log in again' });
      } else {
        return res.status(400).json({ error: 'Invalid token' });
      }
    }
  };





// Model declaration//
const signupusersSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  confirmpassword: {
    type: String,
    required: true
  }
});

const Signupusers = mongoose.model('Signupuser', signupusersSchema);

// poll questions model //

// option schema //
const optionSchema = new mongoose.Schema({
    text: { type: String, required: false },
    imageUrl: { type: String, required: false },
});


// Question Schema
const questionSchema = new mongoose.Schema({
    text: { type: String, required: true },
    options: { type: [optionSchema], required: true }, // Array of options
});

// Poll Schema
const pollSchema = new mongoose.Schema({
  message: { type: String, required: true },
  useremail: { type: String, required: true },
    quizName: { type: String, required: true },
    optionType: {
        type: String,
        enum: ['Text', 'imageUrl', 'Text and Image'],
        required: true
    },
    questions: { type: [questionSchema], required: true }, // Array of questions
});

const Poll = mongoose.model('Poll', pollSchema);



//   QandA type of Questions model schemea//

// Answer Schema
const answerSchema = new mongoose.Schema({
    text: { type: String, required: false },
    isCorrect: { type: Boolean, required: true },
    imageUrl: { type: String, required: false },
});

// Question Schema with Timer
// Adjusted qaQuestionSchema
const qaQuestionSchema = new mongoose.Schema({
  questionText: { type: String, required: true }, // Adjusted
  timer: { type: String, enum: ['Off', '5 sec', '10 sec'], default: 'Off' },
  answers: { type: [answerSchema], required: true }
});


// Q&A Quiz Schema
const qaQuizSchema = new mongoose.Schema({
  message: { type: String, required: true },
  useremail: { type: String, required: true },
    quizName: { type: String, required: true },
    optionType: {
      type: String,
      enum: ['Text', 'Image', 'Text and Image'],
      required: true
  },
    questions: {
        type: [qaQuestionSchema],
        required: true,
        validate: [arrayLimit, '{PATH} exceeds the limit of 5 questions']
    }
});

function arrayLimit(val) {
    return val.length <= 5; // Max 5 questions allowed
}


const QaQuiz = mongoose.model('QaQuiz', qaQuizSchema);


//  response schema //
const userResponseSchema = new mongoose.Schema({
  question: String,
  answer: String,
  correctAnswer: String, // Only for Q&A
  isCorrect: Boolean      // Only for Q&A
});

const quizSchema = new mongoose.Schema({
  quizMessage: String,
  quizName: String,
  userScore: Number, // Only for Q&A
  userResponses: [userResponseSchema]
});

const Quiz = mongoose.model('response', quizSchema);



// Register user
app.post('/signupusers', async (req, res) => {
    try {
      const { name, email, password, confirmpassword } = req.body;
  
      if (password !== confirmpassword) {
        return res.status(400).json({ error: 'Passwords do not match' });
      }
  
      // Hash the password using bcrypt
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
  
      const newuser = new Signupusers({
        name,
        email,
        password: hashedPassword,
        confirmpassword: hashedPassword // Hashing confirm password as well for consistency
      });
  
      const saveduser = await newuser.save();
      res.status(201).json({ message: 'User successfully created', user: saveduser });
    } catch (error) {
      console.error('Error creating user:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });
  


// Login user
app.post('/loginuser', async (req, res, next) => {
    try {
        const { email, password } = req.body;
        

        if (!email || !password) {
            console.log('Missing email or password');
            return res.status(400).json("please fill all the fields");
        }

        // Use the correct model name
        const user = await Signupusers.findOne({ email });

        if (!user) {
            return res.status(400).json("user does not exist");
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(400).json("invalid email and password");
        }

        const token = generateAuthToken(user._id);
        res.status(200).json({
            status: "success",
            message: "Login successful",
            token
        });
    } catch (err) {
        next(err);
    }
});

  
// Update password
// app.patch('/updateuser', async (req, res) => {
//   try {
//     const { name, email, oldPassword, newPassword } = req.body;
//     const query = {};
//     if (name) query.name = name;
//     if (email) query.email = email;
//     if (oldPassword) query.password = oldPassword;

//     const user = await Signupusers.findOne(query);

//     if (!user) {
//       return res.status(404).json({ error: 'User not found or incorrect credentials' });
//     }

//     if (newPassword) {
//       user.password = newPassword;
//       user.confirmpassword = newPassword; // Ensuring confirm password matches new password
//     }
//     if (name) user.name = name;
//     if (email) user.email = email;

//     await user.save();
//     res.status(200).json({ message: 'User details updated successfully' });
//   } catch (error) {
//     console.error('Error updating user details:', error);
//     res.status(500).json({ error: 'Internal Server Error' });
//   }
// });

// get users
// app.get('/users', async (req, res) => {
//   try {

//     const users = await Signupusers.find({});
//     res.status(200).json(users);
//   } catch (error) {
//     console.error('Error fetching users:', error);
//     res.status(500).json({ error: 'Internal Server Error' });
//   }
// });
// search username//
app.get('/searchbyusername', async (req, res) => {
  try {
    const { email } = req.query; // Use query parameter
    const user = await Signupusers.findOne({ email }); // Find user by email
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ name: user.name }); // Return username
  } catch (error) {
    console.error('Error fetching user by username:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Endpoint to retrieve quizzes and polls by user email
app.get('/api/user-quizzes', async (req, res) => {
  try {
      const { email } = req.query;

      // Validate email presence
      if (!email) {
          return res.status(400).json({ error: 'Email query parameter is required' });
      }

      // Find quizzes in both Poll and QaQuiz collections
      const polls = await Poll.find({ useremail: email }, 'quizName');
      const qaQuizzes = await QaQuiz.find({ useremail: email }, 'quizName');

      // Combine the results
      const quizzes = [
          ...polls.map(poll => ({ type: 'Poll', quizName: poll.quizName })),
          ...qaQuizzes.map(quiz => ({ type: 'QAQuiz', quizName: quiz.quizName }))
      ];

      res.status(200).json({ quizzes });
  } catch (error) {
      console.error('Error retrieving quizzes:', error);
      res.status(500).json({ error: 'Internal Server Error' });
  }
});



// Example of a protected route
app.get('/protected', verifyToken, (req, res) => {

    res.status(200).json({ message: 'Access granted to protected route', user: req.user });
  });




// Poll API //
app.post('/api/polls', async (req, res) => {
  try {
    const {useremail, quizName, optionType, questions } = req.body;

    // Check if all questions follow the selected optionType
    for (let question of questions) {
      for (let option of question.options) {
        if ((optionType === 'Text' && !option.text) ||
            (optionType === 'Image' && !option.imageUrl) ||
            (optionType === 'Text and Image' && (!option.text || !option.imageUrl))) {
          return res.status(400).json({
            message: `All options must follow the selected option type '${optionType}'`
          });
        }
      }
    }

    // Validate the number of questions and options
    if (questions.length > 5) {
      return res.status(400).json({ message: 'Maximum of 5 questions are allowed.' });
    }

    for (let question of questions) {
      if (question.options.length < 2 || question.options.length > 4) {
        return res.status(400).json({
          message: 'Each question must have between 2 and 4 options.'
        });
      }
    }
    const message = 'Poll created successfully'

    // Create a new Poll (MongoDB will auto-generate the ID)
    const poll = new Poll({
      message,
      useremail,
      quizName,
      optionType,
      questions
    });

    const uniqueLink = `${req.protocol}://${req.get('host')}/quiz/${poll._id}`;

    await poll.save();
    res.status(201).json({ message: 'Poll created successfully', poll, uniqueLink });

  } catch (error) {
    console.error('Error creating poll:', error);
    res.status(500).json({ message: 'Server error', error });
  }
});


// QandA API //
app.post('/api/qaQuiz', async (req, res) => {
  try {
    const {  useremail,quizName, optionType, questions } = req.body;

    // Validate number of questions
    // if (questions.length > 5) {
    //   return res.status(400).json({ message: 'Maximum of 5 questions are allowed.' });
    // }

    // for (let question of questions) {
    //   // Validate number of options
    //   if (question.answers.length < 2 || question.answers.length > 4) {
    //     return res.status(400).json({
    //       message: 'Each question must have between 2 and 4 options.'
    //     });
    //   }

    //   // Ensure only one correct answer per question
    //   const correctAnswers = question.answers.filter(answer => answer.isCorrect);
    //   if (correctAnswers.length !== 1) {
    //     return res.status(400).json({
    //       message: 'Each question must have exactly one correct answer.'
    //     });
    //   }

    //   // Validate the option type
    //   for (let answer of question.answers) {
    //     if ((optionType === 'Text' && !answer.text) ||
    //         (optionType === 'Image' && !answer.imageUrl) ||
    //         (optionType === 'Text and Image' && (!answer.text || !answer.imageUrl))) {
    //       return res.status(400).json({
    //         message: `All answers must follow the selected option type '${optionType}'`
    //       });
    //     }
    //   }
    // }

    // Create and save the new Q&A quiz

    const message = 'Q&A quiz created successfully'
    const qaQuiz = new QaQuiz({
      message,
      useremail,
      quizName,
      optionType,
      questions
    });

    const savedQuiz = await qaQuiz.save();
    const uniqueLink = `${req.protocol}://${req.get('host')}/quiz/${savedQuiz._id}`;
    res.status(201).json({ message: 'Q&A quiz created successfully', quiz: savedQuiz,uniqueLink});

  } catch (error) {
    console.error('Error creating quiz:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
}

});


// Route to handle quiz display//
app.set('view engine', 'ejs');

app.get('/quiz/:quizId', async (req, res) => {
  try {
      const { quizId } = req.params;

      // Search for the quiz in both Poll and QaQuiz collections
      const poll = await Poll.findOne({ _id: quizId });
      if (poll) {
          // Render the EJS template with the poll data
          return res.render('quiz-template', { quiz: poll, type: 'Poll' });
      }

      const qaQuiz = await QaQuiz.findOne({ _id: quizId });
      if (qaQuiz) {
          // Render the EJS template with the qaQuiz data
          return res.render('quiz-template', { quiz: qaQuiz, type: 'QaQuiz' });
      }

      // If neither is found
      return res.status(404).send('Quiz not found');
  } catch (error) {
      console.error('Error fetching quiz:', error);
      res.status(500).send('Server error');
  }
});

//  resposne user//
// Endpoint to store quiz data
app.post('/api/quiz', async (req, res) => {
  try {
      const quizData = req.body;
      const quiz = new Quiz(quizData);
      await quiz.save();
      res.status(201).send({ message: 'Quiz data saved successfully!' });
  } catch (error) {
      res.status(500).send({ error: 'Failed to save quiz data.' });
  }
});







app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
