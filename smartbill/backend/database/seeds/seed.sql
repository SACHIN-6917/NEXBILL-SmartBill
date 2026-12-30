-- SmartBill Seed Data
-- Note: Users are intentionally not created in this seed.

-- 1. Roles
INSERT INTO roles (name, description) VALUES
    ('Admin', 'Full administrative access to settings, users, products, and reports'),
    ('Staff', 'Standard operational access for billing, purchases, inventory, and expenses')
ON CONFLICT (name) DO NOTHING;

-- 2. Expense Categories
INSERT INTO expense_categories (name, description) VALUES
    ('Rent', 'Office, shop, or warehouse rent'),
    ('Utilities', 'Electricity, water, internet, and telephone bills'),
    ('Salaries & Wages', 'Staff payroll and contractor payments'),
    ('Office Supplies', 'Stationery, printing, and consumables'),
    ('Travel & Logistics', 'Freight, delivery, and business travel')
ON CONFLICT (name) DO NOTHING;

-- 3. Sample GST Rates
-- WARNING: All GST rates below are TEST DATA ONLY, not official rates.
INSERT INTO gst_rates (hsn_sac_code, rate, effective_from, effective_to, source_note)
SELECT '8471', 18.00, DATE '2024-04-01', NULL, 'TEST DATA - Sample rate for laptops/computers (not official)'
WHERE NOT EXISTS (
    SELECT 1 FROM gst_rates WHERE hsn_sac_code = '8471' AND effective_from = DATE '2024-04-01'
);

INSERT INTO gst_rates (hsn_sac_code, rate, effective_from, effective_to, source_note)
SELECT '4820', 12.00, DATE '2024-04-01', NULL, 'TEST DATA - Sample rate for notebooks/stationery (not official)'
WHERE NOT EXISTS (
    SELECT 1 FROM gst_rates WHERE hsn_sac_code = '4820' AND effective_from = DATE '2024-04-01'
);

INSERT INTO gst_rates (hsn_sac_code, rate, effective_from, effective_to, source_note)
SELECT '9983', 18.00, DATE '2024-04-01', NULL, 'TEST DATA - Sample rate for IT/professional services (not official)'
WHERE NOT EXISTS (
    SELECT 1 FROM gst_rates WHERE hsn_sac_code = '9983' AND effective_from = DATE '2024-04-01'
);

-- 4. Sample Products
INSERT INTO products (name, sku, hsn_sac_code, unit, sale_price, purchase_price, current_stock, reorder_level) VALUES
    ('Business Laptop 14"', 'LAP-001', '8471', 'PCS', 55000.00, 48000.00, 10.000, 2.000),
    ('A4 Spiral Notebook', 'STN-001', '4820', 'PCS', 120.00, 80.00, 100.000, 20.000),
    ('Annual Accounting Consultation', 'SRV-001', '9983', 'SVC', 5000.00, 0.00, 0.000, 0.000)
ON CONFLICT (sku) DO NOTHING;
