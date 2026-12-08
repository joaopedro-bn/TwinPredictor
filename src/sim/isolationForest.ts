/**
 * Isolation Forest — implementação compacta do algoritmo original
 * (LIU; TING; ZHOU, 2008), treinada no navegador com dados de operação normal.
 *
 * Escore: s(x, n) = 2^(−E[h(x)] / c(n))
 *   s → 1   : observação facilmente isolada (anômala)
 *   s ≲ 0,5 : comportamento semelhante ao conjunto de treino
 *
 * No projeto final o modelo será treinado em Python (scikit-learn).
 */

type Node =
  | { leaf: true; size: number }
  | { leaf: false; feature: number; split: number; left: Node; right: Node };

const EULER = 0.5772156649;

/** Comprimento médio de caminho de uma busca malsucedida em BST com n elementos. */
export function cFactor(n: number): number {
  if (n <= 1) return 0;
  if (n === 2) return 1;
  return 2 * (Math.log(n - 1) + EULER) - (2 * (n - 1)) / n;
}

function buildTree(data: number[][], depth: number, maxDepth: number): Node {
  if (depth >= maxDepth || data.length <= 1) return { leaf: true, size: data.length };

  const dims = data[0].length;
  // Escolhe um atributo que tenha variação
  for (let attempt = 0; attempt < dims * 2; attempt++) {
    const feature = Math.floor(Math.random() * dims);
    let min = Infinity;
    let max = -Infinity;
    for (const row of data) {
      if (row[feature] < min) min = row[feature];
      if (row[feature] > max) max = row[feature];
    }
    if (max - min < 1e-9) continue;
    const split = min + Math.random() * (max - min);
    const left: number[][] = [];
    const right: number[][] = [];
    for (const row of data) (row[feature] < split ? left : right).push(row);
    return {
      leaf: false,
      feature,
      split,
      left: buildTree(left, depth + 1, maxDepth),
      right: buildTree(right, depth + 1, maxDepth),
    };
  }
  return { leaf: true, size: data.length };
}

function pathLength(x: number[], node: Node, depth: number): number {
  if (node.leaf) return depth + cFactor(node.size);
  return pathLength(x, x[node.feature] < node.split ? node.left : node.right, depth + 1);
}

export class IsolationForest {
  private trees: Node[] = [];
  private psi: number;
  private nTrees: number;

  constructor(nTrees = 100, subsample = 256) {
    this.nTrees = nTrees;
    this.psi = subsample;
  }

  fit(data: number[][]): this {
    const psi = Math.min(this.psi, data.length);
    this.psi = psi;
    const maxDepth = Math.ceil(Math.log2(psi));
    this.trees = [];
    for (let i = 0; i < this.nTrees; i++) {
      const sample: number[][] = [];
      for (let j = 0; j < psi; j++) sample.push(data[Math.floor(Math.random() * data.length)]);
      this.trees.push(buildTree(sample, 0, maxDepth));
    }
    return this;
  }

  score(x: number[]): number {
    let total = 0;
    for (const tree of this.trees) total += pathLength(x, tree, 0);
    const mean = total / this.trees.length;
    return Math.pow(2, -mean / cFactor(this.psi));
  }
}
