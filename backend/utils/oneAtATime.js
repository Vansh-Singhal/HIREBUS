const lastTurn = new Map();

// Runs `work` after any earlier work with the same key (text) has ended, for checks that must still
// be true when the record is written. The app runs as one server, so this needs no database lock.
export const oneAtATime = (key, work) => {
    const turn = Promise.resolve(lastTurn.get(key)).then(work);
    // A failure belongs to its own caller, not to the next one waiting.
    const ended = turn.catch(() => {}).then(() => {
        if (lastTurn.get(key) === ended) lastTurn.delete(key);
    });
    lastTurn.set(key, ended);
    return turn;
};
