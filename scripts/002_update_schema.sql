-- BW Luthieria - Schema Update for flexible status

-- Drop existing enum constraints to allow flexible status
ALTER TABLE public.service_orders 
  ALTER COLUMN status TYPE TEXT,
  ALTER COLUMN status SET DEFAULT 'pending';

ALTER TABLE public.service_orders
  ALTER COLUMN instrument_type TYPE TEXT;

-- Update existing orders to use new status values
UPDATE public.service_orders SET status = 'pending' WHERE status = 'orcamento';
UPDATE public.service_orders SET status = 'in_progress' WHERE status = 'em_andamento';
UPDATE public.service_orders SET status = 'awaiting_parts' WHERE status = 'aguardando_peca';
UPDATE public.service_orders SET status = 'completed' WHERE status = 'finalizado';
UPDATE public.service_orders SET status = 'delivered' WHERE status = 'entregue';
UPDATE public.service_orders SET status = 'awaiting_approval' WHERE status = 'aprovado';

-- Add customer_email column if not exists
ALTER TABLE public.service_orders 
  ADD COLUMN IF NOT EXISTS customer_email TEXT;

-- Make inventory unit_price column accessible
ALTER TABLE public.inventory
  RENAME COLUMN unit_cost TO unit_price;

-- Update transaction type to flexible text
ALTER TABLE public.transactions
  ALTER COLUMN type TYPE TEXT;

-- Update existing transaction types
UPDATE public.transactions SET type = 'income' WHERE type = 'entrada';
UPDATE public.transactions SET type = 'expense' WHERE type = 'saida';

-- Add estimated_completion to orders
ALTER TABLE public.service_orders
  ADD COLUMN IF NOT EXISTS estimated_completion TIMESTAMPTZ;
