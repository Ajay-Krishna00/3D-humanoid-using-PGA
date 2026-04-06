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
    console.log(`\n[API] Received Message: "${msg}"`);
    
    // Procedural Generation Intent parsing
    if (msg.includes('agent') || msg.includes('create') || msg.includes('make') || msg.includes('spawn') || msg.includes('humanoid')) {
        let height = 5.5; // Match office scale
        const heightMatch = msg.match(/height (?:of )?([0-9.]+)/);
        if (heightMatch) height = parseFloat(heightMatch[1]);
        
        let complexity = 1.0;
        const compMatch = msg.match(/complexity (?:of )?([0-9.]+)/);
        if (compMatch) complexity = parseFloat(compMatch[1]);

        console.log(`[API] Triggering FABRICATE action -> Height: ${height}, Complexity: ${complexity}`);

        return res.json({ 
            reply: `Fabricating new agent with height ${height} and complexity ${complexity}...`,
            action: 'FABRICATE',
            config: {
                role: 'Custom Agent',
                geometry: { height, complexity }
            }
        });
    }

    let reply = "Describe the agent you want to construct! (e.g., 'Make an agent with height 6.0 and complexity 1.5')";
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
