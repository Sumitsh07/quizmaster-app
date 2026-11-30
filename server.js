const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static('public'));

// ─── Data Storage ──────────────────────────────────────────────────────────
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'quizzes.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {}
  return {};
}
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}
let quizzes = loadData();

// ─── Multer (memory storage — base64 mein convert karenge) ────────────────
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }
});

// ─── Helper: Convert Buffer to base64 data URI ────────────────────────────
function bufToDataUri(buffer, mimetype) {
  return `data:${mimetype};base64,${buffer.toString('base64')}`;
}

// ─── Helper: Auto-create/restore quiz if missing ──────────────────────────
function getOrCreateQuiz(quizId, adminCode) {
  if (!quizzes[quizId]) {
    quizzes[quizId] = {
      id: quizId,
      title: 'Quiz ' + quizId,
      adminName: 'Admin',
      adminCode: adminCode || ('ADM-' + quizId),
      timeLimit: 0,
      questions: [],
      participants: {},
      status: 'draft',
      createdAt: new Date().toISOString()
    };
    saveData(quizzes);
  } else if (adminCode && (!quizzes[quizId].adminCode || quizzes[quizId].adminCode.startsWith('ADM-') && quizzes[quizId].adminCode !== adminCode)) {
    quizzes[quizId].adminCode = adminCode;
    saveData(quizzes);
  }
  return quizzes[quizId];
}

// ─── Create Quiz ───────────────────────────────────────────────────────────
app.post('/api/quiz/create', (req, res) => {
  const { title, adminName, timeLimit } = req.body;
  const quizId = uuidv4().split('-')[0].toUpperCase();
  const adminCode = 'ADM-' + uuidv4().split('-')[0].toUpperCase();

  quizzes[quizId] = {
    id: quizId, title: title || 'My Quiz',
    adminName: adminName || 'Admin', adminCode,
    timeLimit: parseInt(timeLimit) || 0,
    questions: [], participants: {},
    status: 'draft', createdAt: new Date().toISOString()
  };
  saveData(quizzes);
  res.json({ success: true, quizId, adminCode, link: `/quiz/${quizId}` });
});

// ─── Upload Screenshot (file upload) ──────────────────────────────────────
app.post('/api/quiz/:quizId/upload', upload.single('screenshot'), (req, res) => {
  const { quizId } = req.params;
  const { adminCode, questionText, options, correctAnswer } = req.body;

  const quiz = getOrCreateQuiz(quizId, adminCode);

  const qId = quiz.questions.length + 1;
  const question = {
    id: qId,
    text: questionText || '',
    options: options ? JSON.parse(options) : [],
    correctAnswer: correctAnswer || null,
    // Store as base64 data URI directly — no disk needed!
    image: req.file ? bufToDataUri(req.file.buffer, req.file.mimetype) : null,
    addedAt: new Date().toISOString()
  };

  quiz.questions.push(question);
  saveData(quizzes);
  io.to(quizId).emit('question-added', question);
  res.json({ success: true, question });
});

// ─── Add Question with Cropped Images (base64) ────────────────────────────
app.post('/api/quiz/:quizId/question-b64', (req, res) => {
  const { quizId } = req.params;
  const { adminCode, questionText, options, correctAnswer, qImage, optsImage, image } = req.body;

  const quiz = getOrCreateQuiz(quizId, adminCode);

  const qId = quiz.questions.length + 1;
  const question = {
    id: qId,
    text: questionText || '',
    options: options || [],
    correctAnswer: correctAnswer || null,
    qImage:    qImage    || null,   // top crop (question part)
    optsImage: optsImage || null,   // bottom crop (options part)
    image:     image     || null,   // full image (no crop)
    addedAt: new Date().toISOString()
  };

  quiz.questions.push(question);
  saveData(quizzes);
  io.to(quizId).emit('question-added', question);
  res.json({ success: true, question });
});

// ─── Add Question Manually ─────────────────────────────────────────────────
app.post('/api/quiz/:quizId/question', (req, res) => {
  const { quizId } = req.params;
  const { adminCode, questionText, options, correctAnswer } = req.body;

  const quiz = getOrCreateQuiz(quizId, adminCode);

  const qId = quiz.questions.length + 1;
  const question = {
    id: qId, text: questionText,
    options: options || [],
    correctAnswer: correctAnswer || null,
    addedAt: new Date().toISOString()
  };

  quiz.questions.push(question);
  saveData(quizzes);
  io.to(quizId).emit('question-added', question);
  res.json({ success: true, question });
});

// ─── Add Bulk Questions ───────────────────────────────────────────────────
app.post('/api/quiz/:quizId/questions/bulk', (req, res) => {
  const { quizId } = req.params;
  const { adminCode, questions } = req.body;

  const quiz = getOrCreateQuiz(quizId, adminCode);
  if (!Array.isArray(questions)) return res.status(400).json({ error: 'Questions array required' });

  const now = new Date().toISOString();
  let startId = quiz.questions.length;

  for (const q of questions) {
    startId++;
    quiz.questions.push({
      id: startId,
      text: q.text || '',
      options: Array.isArray(q.options) ? q.options : [],
      correctAnswer: q.correctAnswer || null,
      addedAt: now
    });
  }

  saveData(quizzes);
  io.to(quizId).emit('quiz-updated', quiz.questions);
  res.json({ success: true, count: questions.length, total: quiz.questions.length });
});

// ─── Clear All Questions ───────────────────────────────────────────────────
app.delete('/api/quiz/:quizId/questions/all', (req, res) => {
  const { quizId } = req.params;
  const { adminCode } = req.body;

  const quiz = getOrCreateQuiz(quizId, adminCode);

  quiz.questions = [];
  saveData(quizzes);
  io.to(quizId).emit('quiz-updated', []);
  res.json({ success: true });
});

// ─── Delete Question ───────────────────────────────────────────────────────
app.delete('/api/quiz/:quizId/question/:qNum', (req, res) => {
  const { quizId, qNum } = req.params;
  const { adminCode } = req.body;

  const quiz = getOrCreateQuiz(quizId, adminCode);

  quiz.questions = quiz.questions
    .filter(q => q.id !== parseInt(qNum))
    .map((q, i) => ({ ...q, id: i + 1 }));
  saveData(quizzes);
  io.to(quizId).emit('quiz-updated', quiz.questions);
  res.json({ success: true });
});

// ─── Get Quiz Info ─────────────────────────────────────────────────────────
app.get('/api/quiz/:quizId', (req, res) => {
  const quiz = getOrCreateQuiz(req.params.quizId);
  const quizCopy = { ...quiz };
  delete quizCopy.adminCode;
  delete quizCopy.participants;
  res.json(quizCopy);
});

// ─── Control Quiz (start / end) ────────────────────────────────────────────
app.post('/api/quiz/:quizId/control', (req, res) => {
  const { quizId } = req.params;
  const { adminCode, action } = req.body;

  const quiz = getOrCreateQuiz(quizId, adminCode);

  if (action === 'start') {
    quiz.status = 'live';
    quiz.startedAt = new Date().toISOString();
    io.to(quizId).emit('quiz-started', {
      questions: quiz.questions,
      timeLimit: quiz.timeLimit
    });
  } else if (action === 'end') {
    quiz.status = 'ended';
    quiz.endedAt = new Date().toISOString();
    io.to(quizId).emit('quiz-ended');
  }

  saveData(quizzes);
  res.json({ success: true, status: quiz.status });
});

// ─── Save Answer (auto-save) ───────────────────────────────────────────────
app.post('/api/quiz/:quizId/answer', (req, res) => {
  const { quizId } = req.params;
  const { participantId, questionId, answer } = req.body;

  const quiz = getOrCreateQuiz(quizId);
  if (!quiz.participants[participantId]) {
    quiz.participants[participantId] = { answers: {}, name: participantId };
  }
  quiz.participants[participantId].answers[questionId] = answer;
  saveData(quizzes);
  res.json({ success: true });
});

// ─── Final Submit & Summary ────────────────────────────────────────────────
app.post('/api/quiz/:quizId/submit', (req, res) => {
  const { quizId } = req.params;
  const { participantId, name, answers } = req.body;

  const quiz = getOrCreateQuiz(quizId);

  quiz.participants[participantId] = {
    name: name || participantId,
    answers: answers || {},
    submittedAt: new Date().toISOString()
  };
  saveData(quizzes);

  const participant = quiz.participants[participantId];

  const summary = quiz.questions.map(q => ({
    questionNum: q.id,
    questionText: q.text,
    image: q.image,
    qImage: q.qImage,
    optsImage: q.optsImage,
    options: q.options,
    yourAnswer: participant.answers[q.id] || null,
    correctAnswer: q.correctAnswer,
    isCorrect: q.correctAnswer ? participant.answers[q.id] === q.correctAnswer : null
  }));

  const attempted = summary.filter(s => s.yourAnswer).length;
  const correct   = summary.filter(s => s.isCorrect === true).length;
  const wrong     = summary.filter(s => s.isCorrect === false).length;
  const skipped   = summary.filter(s => !s.yourAnswer).length;

  io.to(quizId).emit('participant-submitted', {
    name: participant.name,
    count: Object.keys(quiz.participants).length
  });

  res.json({ success: true, summary, stats: { total: quiz.questions.length, attempted, correct, wrong, skipped } });
});

// ─── Admin Results ─────────────────────────────────────────────────────────
app.get('/api/quiz/:quizId/results', (req, res) => {
  const { quizId } = req.params;
  const { adminCode } = req.query;
  if (!quizzes[quizId]) return res.status(404).json({ error: 'Quiz not found' });
  if (quizzes[quizId].adminCode !== adminCode) return res.status(403).json({ error: 'Invalid admin code' });
  res.json(quizzes[quizId]);
});

// ─── Pages ─────────────────────────────────────────────────────────────────
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/quiz/:quizId', (req, res) => res.sendFile(path.join(__dirname, 'public', 'quiz.html')));
app.get('/admin/:quizId', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));

// ─── Socket.IO ─────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  socket.on('join-quiz', ({ quizId, name, participantId }) => {
    socket.join(quizId);
    socket.to(quizId).emit('participant-joined', { name, participantId });
    if (quizzes[quizId] && quizzes[quizId].status === 'live') {
      socket.emit('quiz-started', {
        questions: quizzes[quizId].questions,
        timeLimit: quizzes[quizId].timeLimit
      });
    }
  });
  socket.on('join-admin', ({ quizId }) => socket.join(quizId));
});

// ─── Start ─────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n⚡ QuizMaster running on port ${PORT}`);
  if (PORT === 3000) console.log(`   Open: http://localhost:${PORT}\n`);
});
