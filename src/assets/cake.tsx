const Cake = (props: { className?: string; color?: string }) => {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 8 8" className={props.className}>
	<path fill={props.color || "currentColor"} d="M.5 5v.5h7V5M0 5q0-2 2-2V1h1v2h2V1h1v2q2 0 2 2v3H0"></path>
</svg>
  )
}

export default Cake