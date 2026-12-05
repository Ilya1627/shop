jest.mock('../src/db', () => ({ query: jest.fn() }));

const pool = require('../src/db');
const { getProducts, getProductById } = require('../src/products');

describe('products', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('getProducts возвращает строки из базы', async () => {
    const rows = [{ id: 1, name: 'SQL Basics', price: '450.00', category: 'Books' }];
    pool.query.mockResolvedValue([rows]);

    await expect(getProducts()).resolves.toEqual(rows);
    expect(pool.query).toHaveBeenCalledTimes(1);
  });

  test('getProductById возвращает undefined, если товара нет', async () => {
    pool.query.mockResolvedValue([[]]);
    await expect(getProductById(999)).resolves.toBeUndefined();
  });

  test('getProductById передаёт id параметром, а не подставляет в SQL', async () => {
    pool.query.mockResolvedValue([[{ id: 7, name: 'Chess Set' }]]);

    await getProductById(7);

    const [, params] = pool.query.mock.calls[0];
    expect(params).toEqual([7]);
  });

  test('getProducts пробрасывает ошибку базы', async () => {
    pool.query.mockRejectedValue(new Error('ER_NO_SUCH_TABLE'));
    await expect(getProducts()).rejects.toThrow('ER_NO_SUCH_TABLE');
  });
});
