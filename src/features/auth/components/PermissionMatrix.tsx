import { ALL_PERMISSIONS, can, PERMISSION_LABELS } from '../lib/permissions'
import { ROLE_LABELS, ROLES } from '../types'

/**
 * The role → permission table, rendered straight from ROLE_PERMISSIONS.
 * The page and the real checks use the same data, so the documentation can never drift from the code.
 */
export function PermissionMatrix() {
  return (
    <div className="table-wrap">
      <table className="table perm-matrix">
        <thead>
          <tr>
            <th scope="col">Permission</th>
            {ROLES.map((role) => (
              <th key={role} scope="col" className="perm-matrix__role">
                {ROLE_LABELS[role]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ALL_PERMISSIONS.map((permission) => (
            <tr key={permission}>
              <td>
                <div>{PERMISSION_LABELS[permission]}</div>
                <code className="muted small">{permission}</code>
              </td>
              {ROLES.map((role) => (
                <td key={role} className="perm-matrix__cell">
                  {can(role, permission) ? (
                    <span className="perm-yes" aria-label="allowed">
                      ✓
                    </span>
                  ) : (
                    <span className="perm-no" aria-label="not allowed">
                      —
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
