const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// --- GLOBAL DATA STORE ---
let movies = [];
let people = [];
let edges = [];
let graph = {}; // The Adjacency List (Fast Lookup)

// --- 1. DATA LOADER & GRAPH BUILDER ---
const loadData = () => {
    try {
        const moviesData = fs.readFileSync(path.join(__dirname, 'data', 'movies.json'), 'utf8');
        const peopleData = fs.readFileSync(path.join(__dirname, 'data', 'people.json'), 'utf8');
        const edgesData = fs.readFileSync(path.join(__dirname, 'data', 'edges.json'), 'utf8');

        movies = JSON.parse(moviesData);
        people = JSON.parse(peopleData);
        edges = JSON.parse(edgesData);

        buildGraph(); // Build the graph immediately after loading

        console.log(`✅ Data Loaded: ${movies.length} movies, ${people.length} people, ${edges.length} connections.`);
    } catch (err) {
        console.error("❌ Error loading data:", err);
    }
};

const buildGraph = () => {
    graph = {};
    // Initialize empty arrays for all nodes
    movies.forEach(m => graph[m.id] = []);
    people.forEach(p => graph[p.id] = []);

    // Fill connections (Undirected Graph behavior)
    edges.forEach(edge => {
        // Forward link (Movie -> Person)
        if (graph[edge.source]) {
            graph[edge.source].push({ id: edge.target, type: edge.type });
        }
        // Reverse link (Person -> Movie) - Crucial for traversal!
        if (graph[edge.target]) {
            graph[edge.target].push({ id: edge.source, type: edge.type });
        }
    });
    console.log("🔗 Graph Adjacency List Built.");
};

// --- 2. THE RECOMMENDATION ENGINE (BFS) ---
const getRecommendations = (movieTitle) => {
    const startMovie = movies.find(m => m.title.toLowerCase() === movieTitle.toLowerCase());
    if (!startMovie) return { error: "Movie not found" };

    const startNodeId = startMovie.id;
    const scores = {}; // To store scores: { "m2": 10, "m3": 3 }
    
    console.log(`🔍 Starting BFS for: ${startMovie.title} (${startNodeId})`);

    // STEP 1: Find immediate neighbors (The Crew: Directors/Actors)
    const crewNeighbors = graph[startNodeId] || [];

    crewNeighbors.forEach(crewEdge => {
        const personId = crewEdge.id;
        const connectionType = crewEdge.type; // DIRECTED_BY or ACTED_IN

        // STEP 2: From this Crew member, find *their* movies
        const personMovies = graph[personId] || [];

        personMovies.forEach(movieEdge => {
            const targetMovieId = movieEdge.id;

            // Don't recommend the movie we started with
            if (targetMovieId === startNodeId) return;

            // Initialize score if new
            if (!scores[targetMovieId]) scores[targetMovieId] = 0;

            // SCORING LOGIC
            // Rule 1: Same Director (+10)
            if (connectionType === "DIRECTED_BY" && movieEdge.type === "DIRECTED_BY") {
                scores[targetMovieId] += 10;
            }
            // Rule 2: Same Actor (+3)
            if (connectionType === "ACTED_IN" && movieEdge.type === "ACTED_IN") {
                scores[targetMovieId] += 3;
            }
        });
    });

    // STEP 3: Genre Bonus (+1)
    // We iterate the found movies to check genres
    Object.keys(scores).forEach(movieId => {
        const targetMovie = movies.find(m => m.id === movieId);
        if (targetMovie && targetMovie.genre === startMovie.genre) {
            scores[movieId] += 1;
        }
    });

    // STEP 4: Format and Sort Results
    const results = Object.keys(scores).map(movieId => {
        const movie = movies.find(m => m.id === movieId);
        return {
            title: movie.title,
            genre: movie.genre,
            score: scores[movieId],
            reason: `Score: ${scores[movieId]}` // Debug info
        };
    });

    // Sort descending by score
    return results.sort((a, b) => b.score - a.score).slice(0, 5); // Top 5
};

// --- 3. API ENDPOINTS ---
app.get('/', (req, res) => {
    res.send({ message: "CineGraph API Running", stats: { movies: movies.length } });
});

app.get('/api/recommend', (req, res) => {
    const title = req.query.title;
    if (!title) return res.status(400).send({ error: "Please provide a title query param" });

    const results = getRecommendations(title);
    
    if (results.error) return res.status(404).send(results);
    res.json(results);
});

// Start Server
app.listen(PORT, () => {
    loadData();
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});