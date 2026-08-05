
const StatLine = (props: { className?: string; color?: string }) => {
  const color = props.color ?? "#2dcb94"

  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24" className={props.className}>
      <g fill="none" stroke={color} strokeLinecap="round" strokeWidth={2}>
        <path strokeLinejoin="round" d="m21 6l-5.293 5.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 0-1.414 0L7 14"></path>
        <path d="M3 3v14.8c0 1.12 0 1.68.218 2.108a2 2 0 0 0 .874.874C4.52 21 5.08 21 6.2 21H21"></path>
      </g>
    </svg>
  )
}

export default StatLine