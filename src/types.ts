 import type { LignePanier, Produit, Tri } from "./types.ts";
 export type Categorie = "vetements" | "chaussures" | "accessoires" | "maison";

export type Produit = {
  readonly id: number;
  nom: string;
  prix: number;
  categorie: Categorie;
  stock: number;
};

export type LignePanier = {
  produit: Produit;
  quantite: number;
};
export type Tri = "aucun" | "prix-croissant" | "prix-decroissant" | "nom";
export type Resume = {
  sousTotal: number;
  remise: number;
  livraison: number;
  total: number;
};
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