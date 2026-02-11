import { generateId } from './helpers';

const categories = [
    { id: generateId(), name: 'Ichimliklar', icon: '🥤' },
    { id: generateId(), name: 'Oziq-ovqat', icon: '🍞' },
    { id: generateId(), name: 'Sut mahsulotlari', icon: '🥛' },
    { id: generateId(), name: 'Shirinliklar', icon: '🍫' },
    { id: generateId(), name: 'Tozalash', icon: '🧹' },
    { id: generateId(), name: 'Shaxsiy gigiyena', icon: '🧴' },
];

const products = [
    { id: generateId(), name: 'Coca-Cola 1L', barcode: '4600000001', categoryId: categories[0].id, costPrice: 8000, sellPrice: 12000, quantity: 48, minQuantity: 10 },
    { id: generateId(), name: 'Pepsi 1.5L', barcode: '4600000002', categoryId: categories[0].id, costPrice: 9000, sellPrice: 13000, quantity: 35, minQuantity: 10 },
    { id: generateId(), name: 'Oq non', barcode: '4600000003', categoryId: categories[1].id, costPrice: 3000, sellPrice: 5000, quantity: 20, minQuantity: 5 },
    { id: generateId(), name: 'Tuxum (10 dona)', barcode: '4600000004', categoryId: categories[1].id, costPrice: 18000, sellPrice: 24000, quantity: 15, minQuantity: 5 },
    { id: generateId(), name: 'Sut 1L (Lactel)', barcode: '4600000005', categoryId: categories[2].id, costPrice: 12000, sellPrice: 16000, quantity: 22, minQuantity: 8 },
    { id: generateId(), name: 'Qatiq 0.5L', barcode: '4600000006', categoryId: categories[2].id, costPrice: 7000, sellPrice: 10000, quantity: 18, minQuantity: 5 },
    { id: generateId(), name: 'Snickers 50g', barcode: '4600000007', categoryId: categories[3].id, costPrice: 5000, sellPrice: 8000, quantity: 60, minQuantity: 15 },
    { id: generateId(), name: 'Alpen Gold shokolad', barcode: '4600000008', categoryId: categories[3].id, costPrice: 10000, sellPrice: 15000, quantity: 25, minQuantity: 10 },
    { id: generateId(), name: 'Choy (100 paket)', barcode: '4600000009', categoryId: categories[1].id, costPrice: 15000, sellPrice: 22000, quantity: 12, minQuantity: 5 },
    { id: generateId(), name: 'Shakar 1kg', barcode: '4600000010', categoryId: categories[1].id, costPrice: 8000, sellPrice: 12000, quantity: 30, minQuantity: 10 },
    { id: generateId(), name: 'Un 1kg', barcode: '4600000011', categoryId: categories[1].id, costPrice: 6000, sellPrice: 9000, quantity: 4, minQuantity: 8 },
    { id: generateId(), name: 'Osh yog\'i 1L', barcode: '4600000012', categoryId: categories[1].id, costPrice: 20000, sellPrice: 28000, quantity: 14, minQuantity: 5 },
    { id: generateId(), name: 'Fairy yuvish vositasi', barcode: '4600000013', categoryId: categories[4].id, costPrice: 12000, sellPrice: 18000, quantity: 8, minQuantity: 3 },
    { id: generateId(), name: 'Domestos 1L', barcode: '4600000014', categoryId: categories[4].id, costPrice: 15000, sellPrice: 22000, quantity: 6, minQuantity: 3 },
    { id: generateId(), name: 'Tish pastasi Colgate', barcode: '4600000015', categoryId: categories[5].id, costPrice: 8000, sellPrice: 14000, quantity: 3, minQuantity: 5 },
    { id: generateId(), name: 'Sovun Safeguard', barcode: '4600000016', categoryId: categories[5].id, costPrice: 4000, sellPrice: 7000, quantity: 20, minQuantity: 8 },
    { id: generateId(), name: 'Mineral suv 1.5L', barcode: '4600000017', categoryId: categories[0].id, costPrice: 3000, sellPrice: 5000, quantity: 40, minQuantity: 10 },
    { id: generateId(), name: 'Fanta 1L', barcode: '4600000018', categoryId: categories[0].id, costPrice: 8000, sellPrice: 12000, quantity: 2, minQuantity: 10 },
];

const customers = [
    { id: generateId(), name: 'Anvar Karimov', phone: '901234567', createdAt: '2026-01-15T10:00:00' },
    { id: generateId(), name: 'Dilshod Rahimov', phone: '937654321', createdAt: '2026-01-18T14:30:00' },
    { id: generateId(), name: 'Nodira Aliyeva', phone: '951112233', createdAt: '2026-01-20T09:00:00' },
    { id: generateId(), name: 'Bahrom Toshmatov', phone: '904445566', createdAt: '2026-01-22T16:00:00' },
    { id: generateId(), name: 'Gulnora Mirzayeva', phone: '917778899', createdAt: '2026-01-25T11:30:00' },
    { id: generateId(), name: 'Sardor Umarov', phone: '933210987', createdAt: '2026-02-01T08:00:00' },
];

function generateSales(productList, customerList) {
    const sales = [];
    const paymentTypes = ['naqd', 'plastik', 'nasiya'];
    const now = new Date();

    for (let i = 14; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const salesCount = Math.floor(Math.random() * 4) + 2;

        for (let j = 0; j < salesCount; j++) {
            const itemCount = Math.floor(Math.random() * 3) + 1;
            const items = [];
            const usedIds = new Set();
            for (let k = 0; k < itemCount; k++) {
                let p;
                do {
                    p = productList[Math.floor(Math.random() * productList.length)];
                } while (usedIds.has(p.id));
                usedIds.add(p.id);
                const qty = Math.floor(Math.random() * 3) + 1;
                items.push({
                    productId: p.id,
                    name: p.name,
                    costPrice: p.costPrice,
                    sellPrice: p.sellPrice,
                    quantity: qty
                });
            }
            const total = items.reduce((s, it) => s + it.sellPrice * it.quantity, 0);
            const payType = paymentTypes[Math.floor(Math.random() * paymentTypes.length)];
            const saleDate = new Date(date);
            saleDate.setHours(8 + Math.floor(Math.random() * 12), Math.floor(Math.random() * 60));

            const sale = {
                id: generateId(),
                items,
                total,
                paymentType: payType,
                date: saleDate.toISOString(),
            };

            if (payType === 'nasiya') {
                sale.customerId = customerList[Math.floor(Math.random() * customerList.length)].id;
            }

            sales.push(sale);
        }
    }
    return sales;
}

function generateDebts(salesList, customerList) {
    const debts = [];
    const nasiyaSales = salesList.filter(s => s.paymentType === 'nasiya');

    for (const sale of nasiyaSales) {
        const isPaid = Math.random() > 0.6;
        const debt = {
            id: generateId(),
            customerId: sale.customerId,
            saleId: sale.id,
            amount: sale.total,
            paidAmount: isPaid ? sale.total : (Math.random() > 0.5 ? Math.round(sale.total * 0.5) : 0),
            date: sale.date,
            dueDate: new Date(new Date(sale.date).getTime() + (7 + Math.floor(Math.random() * 23)) * 86400000).toISOString(),
            status: isPaid ? 'paid' : 'pending',
            payments: [],
        };
        if (debt.paidAmount > 0 && !isPaid) {
            debt.payments.push({
                id: generateId(),
                amount: debt.paidAmount,
                date: new Date(new Date(sale.date).getTime() + Math.floor(Math.random() * 7) * 86400000).toISOString(),
            });
        }
        if (isPaid) {
            debt.payments.push({
                id: generateId(),
                amount: sale.total,
                date: new Date(new Date(sale.date).getTime() + Math.floor(Math.random() * 5) * 86400000).toISOString(),
            });
        }
        debts.push(debt);
    }
    return debts;
}

export function seedAllData() {
    const sales = generateSales(products, customers);
    const debts = generateDebts(sales, customers);

    return {
        categories,
        products,
        customers,
        sales,
        debts,
    };
}
