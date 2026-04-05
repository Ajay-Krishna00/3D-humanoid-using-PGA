import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// In-Memory Matrix DB Simulation
const memoryMatrix = {
    test_coverage: "100%",
    nodeScores: {
        "LEDDriver": 9.8,
        "OpticalMask": 9.2,
        "SensorArray": 8.9
    }
};

app.post('/api/humanoid/chat', (req, res) => {
    const msg = req.body.message.toLowerCase();
    let reply = "I am the procedural simulation agent. How can I assist?";
    
    if (msg.includes('test coverage')) {
        reply = `The current test coverage is ${memoryMatrix.test_coverage}.`;
    } else if (msg.includes('node score')) {
        reply = `Node scores: LEDDriver (${memoryMatrix.nodeScores.LEDDriver}), SensorArray (${memoryMatrix.nodeScores.SensorArray})`;
    } else if (msg.includes('transform')) {
        reply = "Initiating device transformation via Genesis Fabricator...";
    }
    
    res.json({ reply });
});

app.get('/api/humanoid/memory', (req, res) => {
    const key = req.query.key;
    if (key && memoryMatrix[key]) {
        res.json({ data: memoryMatrix[key] });
    } else {
        res.json({ data: memoryMatrix });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`[Genesis Engine] Backend running on http://localhost:${PORT}`);
});
