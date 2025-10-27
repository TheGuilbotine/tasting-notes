import { useEffect, useState } from "react";

type Note = {
    id: number;
    wine: string;
    rating: number;
    notes: string;
    created_at: string;
};

export default function App() {
    const [notes, setNotes] = useState<Note[]>([]);
    const [wine, setWine] = useState("");
    const [rating, setRating] = useState(0);
    const [noteText, setNoteText] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    async function load() {
        setLoading(true);
        setError("");
        try {
            const res = await fetch("/api/notes");
            if (!res.ok) throw new Error();
            const json = await res.json();
            setNotes(json.data);
        } catch {
                setError("Failed to load notes.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");

        const oprimisticNote: Note = {
            id: Math.random(),
            wine,
            rating,
            notes: noteText,
            created_at: new Date().toISOString()
        };

        setNotes(notes => [oprimisticNote, ...notes]);

        try {
            const res = await fetch("/api/notes", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    wine,
                    rating,
                    notes: noteText
                })
            });
            if (!res.ok) throw new Error();
            const json = await res.json();
            setNotes(notes => [json.data, ...notes.filter(n => n.id !== oprimisticNote.id)]);
            setWine("");
            setRating(3);
            setNoteText("");
        } catch {
            setError("Failed to save note (rating must be 1–5). Reverting.");
            setNotes(notes => notes.filter(n => n.id !== oprimisticNote.id));
        }
    }
    return (
        <div className="p-6 max-w-2xl mx-auto font-sans">
            <h1 className="text-2xl mb-4">Tasting Notes</h1>

            <form onSubmit={handleSubmit} className="space-y-2 mb-6">
                <input className="border p-2 w-full" placeholder="Wine name" required
                       value={wine} onChange={e=>setWine(e.target.value)} />
                <input className="border p-2 w-full" type="number" min={1} max={5}
                       value={rating} onChange={e=>setRating(+e.target.value)} />
                <textarea className="border p-2 w-full" placeholder="Notes"
                          value={noteText} onChange={e=>setNoteText(e.target.value)} />
                <button className="border p-2">Add note</button>
            </form>

            {loading && <p>Loading…</p>}
            {error && <p style={{color:"red"}}>{error}</p>}
            {!loading && notes.length === 0 && <p>Nothing yet.</p>}

            <ul className="space-y-2">
                {notes.map(n => (
                    <li key={n.id} className="border p-2">
                        <div className="font-medium">{n.wine} • {n.rating}/5</div>
                        <div>{n.notes}</div>
                        <div style={{opacity:0.7, fontSize:12}}>
                            {new Date(n.created_at).toLocaleString()}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}