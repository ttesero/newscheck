import { Link, useLocation } from 'react-router-dom'
import { VerdictBadge, type Analysis } from '@/features/analysis'
import { formatDateTime } from '@/shared/lib/format'

export function UserActivityTable({ items }: { items: Analysis[] }) {
  const location = useLocation()
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Headline</th>
            <th scope="col" className="num">
              Score
            </th>
            <th scope="col">Verdict</th>
            <th scope="col">Date</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <Link className="link table__title" to={`/analyses/${item.id}`} state={{ from: location.pathname }}>
                  {item.title}
                </Link>
              </td>
              <td className="num">
                <strong>{item.overallScore}</strong>
              </td>
              <td>
                <VerdictBadge verdict={item.verdict} />
              </td>
              <td className="muted nowrap">{formatDateTime(item.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
