import type { LignePanier, Produit, Tri } from "./types.ts";
const formateur = new Intl.NumberFormat("fr-SN", {
  style: "currency",
  currency: "XOF",
});

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}
export function trierProduits(produits: readonly Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) => a.nom.localeCompare(b.nom, "fr"));
    case "aucun":
      return [...produits];
  }
}

export function estTri(valeur: string): valeur is Tri {
  return ["aucun", "prix-croissant", "prix-decroissant", "nom"].includes(valeur);
}
export function panierVersTexte(panier: LignePanier[]): string {
  return JSON.stringify(panier.map((l) => ({ id: l.produit.id, quantite: l.quantite })));
}

function estLigneSauvegardee(valeur: unknown): valeur is { id: number; quantite: number } {
  return (
    typeof valeur === "object" &&
    valeur !== null &&
    "id" in valeur &&
    typeof valeur.id === "number" &&
    "quantite" in valeur &&
    typeof valeur.quantite === "number"
  );
}

export function texteVersPanier(texte: string | null, catalogue: readonly Produit[]): LignePanier[] {
  if (texte === null) return [];

  try {
    const donnees: unknown = JSON.parse(texte);
    if (!Array.isArray(donnees)) return [];

    const panier: LignePanier[] = [];
    for (const element of donnees as unknown[]) {
      if (!estLigneSauvegardee(element)) continue;

      const produit = catalogue.find((p) => p.id === element.id);
      if (!produit) continue;

      const quantite = Math.min(Math.floor(element.quantite), produit.stock);
      if (quantite > 0 && !panier.some((l) => l.produit.id === produit.id)) {
        panier.push({ produit, quantite });
      }
    }
    return panier;
  } catch {
    return [];
  }
}