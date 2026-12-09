export const ROLES = {
  WAKASEK_SARPRAS: "Wakasek Sarpras",
  TATA_USAHA: "Tata Usaha",
};

export function normalizeRole(role) {
  return String(role ?? "").trim().toLowerCase();
}

export function hasRoleAccess(userRole, allowedRoles) {
  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) {
    return false;
  }

  const normalizedUserRole = normalizeRole(userRole);
  if (!normalizedUserRole) {
    return false;
  }

  return allowedRoles.some(
    (allowedRole) => normalizeRole(allowedRole) === normalizedUserRole
  );
}

export function getDefaultRouteByRole(userRole) {
  if (hasRoleAccess(userRole, [ROLES.WAKASEK_SARPRAS])) {
    return "/dashboard";
  }

  if (hasRoleAccess(userRole, [ROLES.TATA_USAHA])) {
    return "/peminjaman";
  }

  return "/login";
}

export function filterNavigasiByRole(navigasiGroups, userRole) {
  return navigasiGroups
    .map((grup) => {
      if (grup.allowedRoles && !hasRoleAccess(userRole, grup.allowedRoles)) {
        return null;
      }

      const menuTampil = (grup.menu || [])
        .map((menu) => {
          if (!hasRoleAccess(userRole, menu.allowedRoles)) {
            return null;
          }

          if (Array.isArray(menu.submenu)) {
            const submenuTampil = menu.submenu.filter((sub) =>
              hasRoleAccess(userRole, sub.allowedRoles ?? menu.allowedRoles)
            );

            if (submenuTampil.length === 0) {
              return null;
            }

            return {
              ...menu,
              submenu: submenuTampil,
            };
          }

          return menu;
        })
        .filter(Boolean);

      if (menuTampil.length === 0) {
        return null;
      }

      return {
        ...grup,
        menu: menuTampil,
      };
    })
    .filter(Boolean);
}

export function isRouteAllowedForRole(navigasiGroups, pathname, userRole) {
  if (!pathname) return true;

  const allMenus = navigasiGroups.flatMap((grup) => grup.menu || []);
  const matchedMenu = allMenus.find(
    (menu) => pathname === menu.url || pathname.startsWith(`${menu.url}/`)
  );

  if (!matchedMenu) {
    return true;
  }

  return hasRoleAccess(userRole, matchedMenu.allowedRoles);
}
