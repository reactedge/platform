const icons = new Map<string, string>();

function register(names: string[], path: string) {
    for (const name of names) icons.set(name.toLowerCase(), path);
}

register([""], "M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z");
register(["Plumbers", "Plumbing"], "M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13ZM8 15a4 4 0 0 0 4 4");
register(["Bathrooms"], "M2 12h20M4 12V6a3 3 0 0 1 6 0M3 12l2 7h14l2-7M6 19v2m12-2v2");
register(["Kitchens"], "M3 9h18M5 9v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M7 6h10m-7 0V4h4v2");
register(["Boilers", "Central heating"], "M12 2c1 6-7 8-7 13a7 7 0 0 0 14 0c0-3-1-5-3-7l-1 4c0-5-1-8-3-10Zm0 20q-6-2 0-9 6 7 0 9Z");
register(["Electricians", "Rewiring", "Electrical fault finding"], "M14 2 4 14h7l-1 8 10-12h-7Z");
register(["Solar panels"], "M12 2v2m-7 0 2 2m12-2-2 2M8 10a4 4 0 0 1 8 0M5 11h14l3 10H2ZM10 11 9 21m5-10 1 10M4 16h16");
register(["Battery storage"], "M2 6h18v12H2ZM22 10v4M5 12h4m-2-2v4m6-2h4");
register(["Sockets"], "M8 3v5m8-5v5M5 8h14v3a7 7 0 0 1-14 0ZM12 18v4");
register(["Lighting"], "M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4");
register(["Carpenters", "Carpentry", "Woodwork"], "m3 20 10-11 3 3L6 23ZM8 5l3-3 5 1 6 6-4 4Z");
register(["Roofers", "Pitched roofs", "Outbuildings", "Leadwork"], "M2 12 12 3l10 9M5 10v11h14V10M10 21v-7h4v7");
register(["Slating", "Tiling", "Patios", "Paving"], "M3 3h18v18H3ZM3 9h18M3 15h18M12 3v6m0 6v6M7 9v6m10-6v6");
register(["Decorators", "Painting", "Spray finishes"], "M3 3h15v6H3ZM18 6h3v7h-9v3m-2 0h4v6h-4Z");
register(["Landscapers", "Garden design"], "M20 3C14 6 4 3 4 14a6 6 0 0 0 6 6C21 20 19 9 20 3ZM3 21l12-12");
register(["Fencing", "Decking"], "M4 21V6l2-3 2 3v15Zm12 0V6l2-3 2 3v15ZM8 9h8m-8 7h8");
register(["Dustless sanding"], "M3 14h18v6H3ZM6 14V9h12v5M9 9V5h6v4");

export function specialityIcon(name: string) {
    return icons.get(name.toLowerCase()) ?? "M3 3h9l10 10-9 9L3 12ZM8 8h.1";
}
