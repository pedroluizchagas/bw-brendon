-- BW Luthieria Database Schema

-- Enum para tipos de instrumento
CREATE TYPE instrument_type AS ENUM ('guitarra', 'violao', 'contrabaixo', 'outro');

-- Enum para status de ordem de serviço
CREATE TYPE order_status AS ENUM ('orcamento', 'aprovado', 'em_andamento', 'aguardando_peca', 'finalizado', 'entregue');

-- Enum para tipo de transação financeira
CREATE TYPE transaction_type AS ENUM ('entrada', 'saida');

-- Tabela de clientes
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  address TEXT,
  city TEXT DEFAULT 'Divinópolis',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de serviços disponíveis
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  base_price DECIMAL(10,2) NOT NULL,
  category TEXT NOT NULL, -- regulagem, eletrica, customizacao, reparos
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de ordens de serviço
CREATE TABLE IF NOT EXISTS public.service_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  instrument_type instrument_type NOT NULL,
  instrument_brand TEXT,
  instrument_model TEXT,
  status order_status DEFAULT 'orcamento',
  delivery_requested BOOLEAN DEFAULT false,
  delivery_address TEXT,
  delivery_fee DECIMAL(10,2) DEFAULT 0,
  notes TEXT,
  total_price DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Tabela de serviços da ordem (relacionamento N:N)
CREATE TABLE IF NOT EXISTS public.order_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.service_orders(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  service_name TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de estoque
CREATE TABLE IF NOT EXISTS public.inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL, -- cordas, captadores, tarraxas, trastes, potenciometros, outros
  quantity INTEGER DEFAULT 0,
  min_quantity INTEGER DEFAULT 5,
  unit_cost DECIMAL(10,2) DEFAULT 0,
  supplier TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de transações financeiras
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.service_orders(id) ON DELETE SET NULL,
  type transaction_type NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  description TEXT NOT NULL,
  category TEXT, -- servico, material, despesa, outro
  payment_method TEXT, -- dinheiro, pix, cartao, transferencia
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_service_orders_status ON public.service_orders(status);
CREATE INDEX IF NOT EXISTS idx_service_orders_customer ON public.service_orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON public.transactions(type);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON public.transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_inventory_category ON public.inventory(category);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_service_orders_updated_at
  BEFORE UPDATE ON public.service_orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_inventory_updated_at
  BEFORE UPDATE ON public.inventory
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Dados iniciais: Serviços padrão
INSERT INTO public.services (name, description, base_price, category) VALUES
  ('Regulagem Completa', 'Ajuste de tensor, ação das cordas, oitavação e entonação', 120.00, 'regulagem'),
  ('Troca de Cordas', 'Troca de cordas com limpeza da escala', 40.00, 'regulagem'),
  ('Ajuste de Tensor', 'Ajuste do tensor do braço', 50.00, 'regulagem'),
  ('Limpeza e Hidratação', 'Limpeza completa e hidratação da escala', 60.00, 'regulagem'),
  ('Troca de Captadores', 'Instalação de novos captadores', 150.00, 'eletrica'),
  ('Blindagem', 'Blindagem completa da cavidade eletrônica', 180.00, 'eletrica'),
  ('Troca de Potenciômetros', 'Substituição de pots e capacitores', 80.00, 'eletrica'),
  ('Instalação de Preamp', 'Instalação de pré-amplificador ativo', 200.00, 'eletrica'),
  ('Pintura Custom', 'Pintura personalizada do corpo', 800.00, 'customizacao'),
  ('Instalação de Floyd Rose', 'Instalação de ponte Floyd Rose', 450.00, 'customizacao'),
  ('Refret Completo', 'Troca de todos os trastes', 600.00, 'customizacao'),
  ('Reparo de Traste', 'Nivelamento e coroamento de trastes', 150.00, 'reparos'),
  ('Reparo de Rachadura', 'Reparo de rachaduras no corpo ou braço', 200.00, 'reparos'),
  ('Colagem de Braço', 'Recolagem de braço descolado', 250.00, 'reparos'),
  ('Reparo de Headstock', 'Reparo de headstock quebrado', 350.00, 'reparos')
ON CONFLICT DO NOTHING;

-- Dados iniciais: Itens de estoque
INSERT INTO public.inventory (name, category, quantity, min_quantity, unit_cost, supplier) VALUES
  ('Cordas Elica .010', 'cordas', 15, 5, 35.00, 'Distribuidor Musical'),
  ('Cordas Elica .011', 'cordas', 10, 5, 38.00, 'Distribuidor Musical'),
  ('Cordas Violão Nylon', 'cordas', 8, 5, 45.00, 'Distribuidor Musical'),
  ('Cordas Contrabaixo .045', 'cordas', 6, 3, 85.00, 'Distribuidor Musical'),
  ('Captador Humbucker', 'captadores', 4, 2, 180.00, 'Importadora XYZ'),
  ('Captador Single Coil', 'captadores', 3, 2, 120.00, 'Importadora XYZ'),
  ('Tarraxas Blindadas', 'tarraxas', 5, 3, 95.00, 'Ferragens Music'),
  ('Tarraxas Vintage', 'tarraxas', 3, 2, 75.00, 'Ferragens Music'),
  ('Kit Trastes Médio', 'trastes', 4, 2, 65.00, 'Luthier Supply'),
  ('Kit Trastes Jumbo', 'trastes', 3, 2, 75.00, 'Luthier Supply'),
  ('Potenciômetro 500k', 'potenciometros', 10, 5, 15.00, 'Eletrônica Center'),
  ('Potenciômetro 250k', 'potenciometros', 8, 5, 15.00, 'Eletrônica Center'),
  ('Capacitor Orange Drop', 'potenciometros', 6, 3, 25.00, 'Eletrônica Center'),
  ('Fita de Cobre', 'outros', 5, 2, 35.00, 'Eletrônica Center'),
  ('Óleo de Limão', 'outros', 4, 2, 28.00, 'Luthier Supply')
ON CONFLICT DO NOTHING;
