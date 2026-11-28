export function createInitialSeedData() {
  return {
    // Mantidos porque alimentam os selects/checkboxes do formulário de cadastro de alimentos
    categorias: [
      { id: 1, nome: 'Hortifruti' },
      { id: 2, nome: 'Padaria e Confeitaria' },
      { id: 3, nome: 'Laticínios' },
      { id: 4, nome: 'Grãos e Cereais' },
      { id: 5, nome: 'Refeições Prontas' },
      { id: 6, nome: 'Bebidas' },
    ],

    tiposPeso: [
      { id: 1, tipo: 'kg' },
      { id: 2, tipo: 'g' },
      { id: 3, tipo: 'L' },
      { id: 4, tipo: 'ml' },
      { id: 5, tipo: 'un' },
    ],

    // Zerados para cadastro 100% manual
    usuarios: [],
    ongs: [],
    empresas: [],
    alimentos: [],
    pedidos: [],
    favoritos: [],
    uploadedImages: {},
  };
}