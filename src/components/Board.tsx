import './Board.css';

export default function Board({squares, handleSquareClick}: {squares: (string | null)[], handleSquareClick: (index: number) => void}){
    return(
        <>
        <div className="board-container">
            <div className="board">
                {squares.map((square: string | null, index: number) => (
                    <button key={index} onClick={() => handleSquareClick(index)}>{square}</button>
                ))}
            </div>
        </div>
        </>
    )
}