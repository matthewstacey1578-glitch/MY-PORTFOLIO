type Point = [number, number]

const baseStars: Point[] = [
  [3, 10], [8, 22], [14, 7], [19, 28], [25, 12], [31, 34], [37, 18], [43, 7],
  [49, 27], [55, 13], [61, 36], [67, 18], [73, 8], [79, 28], [85, 12], [92, 24],
  [97, 7], [5, 47], [12, 38], [18, 57], [24, 44], [30, 63], [36, 48], [42, 70],
  [48, 51], [54, 66], [60, 47], [66, 61], [72, 43], [78, 58], [84, 41], [91, 54],
  [97, 38], [3, 73], [10, 88], [16, 69], [23, 82], [29, 72], [35, 91], [41, 79],
  [47, 94], [53, 76], [59, 88], [65, 72], [71, 93], [77, 78], [83, 89], [90, 70],
  [97, 86],
]

const detailStars: Point[] = baseStars.slice(0, 35).map(([x, y], index) => [
  Math.min(99, x + 2.5 + (index % 3) * 1.7),
  Math.min(98, y + 4 + (index % 4) * 1.9),
])

const stars = [...baseStars, ...detailStars]

const connections = stars.flatMap((_, index) => {
  const links: [number, number][] = []
  if (index + 1 < stars.length && index % 5 !== 4) links.push([index, index + 1])
  if (index + 6 < stars.length && index % 3 === 0) links.push([index, index + 6])
  if (index + 12 < stars.length && index % 7 === 0) links.push([index, index + 12])
  return links
})

const ConstellationBackground = () => (
  <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
    <div className="absolute inset-0 grid-fade opacity-30" />
    <svg className="constellation-field absolute -inset-[8%] h-[116%] w-[116%] opacity-75" preserveAspectRatio="none">
      {connections.map(([from, to], index) => (
        <line
          key={`${from}-${to}`}
          className="constellation-line"
          x1={`${stars[from][0]}%`}
          y1={`${stars[from][1]}%`}
          x2={`${stars[to][0]}%`}
          y2={`${stars[to][1]}%`}
          stroke="rgba(41, 164, 192, 0.19)"
          strokeWidth={index % 9 === 0 ? '1.2' : '0.7'}
          style={{ animationDelay: `${(index % 8) * -0.8}s` }}
        />
      ))}
      {stars.map(([x, y], index) => (
        <circle
          key={`${x}-${y}-${index}`}
          className="constellation-star"
          cx={`${x}%`}
          cy={`${y}%`}
          r={index % 8 === 0 ? 2.4 : index % 3 === 0 ? 1.7 : 1.15}
          fill={index % 4 === 0 ? '#62c9dc' : '#2499b2'}
          style={{ animationDelay: `${(index % 9) * -0.7}s` }}
        />
      ))}
    </svg>
    <div className="ambient-glow ambient-glow-one absolute left-1/3 top-1/4 h-80 w-80 rounded-full bg-primary-500/10 blur-[110px]" />
    <div className="ambient-glow ambient-glow-two absolute right-0 top-2/3 h-96 w-96 rounded-full bg-primary-400/10 blur-[130px]" />
  </div>
)

export default ConstellationBackground
