import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  role: 'user' | 'admin';
  wallet_balance: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Country = {
  id: number;
  name: string;
  code: string;
  dial_code: string;
  flag_emoji: string;
  is_available: boolean;
  monthly_price: number;
  created_at: string;
};

export type VirtualNumber = {
  id: string;
  number: string;
  country_id: number;
  country_code: string;
  status: 'available' | 'rented' | 'reserved' | 'inactive';
  owner_id: string | null;
  monthly_price: number;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  countries?: Country;
};

export type SmsMessage = {
  id: string;
  virtual_number_id: string;
  owner_id: string;
  sender: string;
  body: string;
  received_at: string;
  is_read: boolean;
  created_at: string;
  virtual_numbers?: VirtualNumber;
};

export type Transaction = {
  id: string;
  user_id: string;
  type: 'credit' | 'debit';
  category: 'deposit' | 'number_purchase' | 'subscription' | 'refund' | 'withdrawal';
  amount: number;
  description: string;
  reference: string | null;
  status: 'pending' | 'completed' | 'failed';
  created_at: string;
};

export type Subscription = {
  id: string;
  user_id: string;
  virtual_number_id: string;
  plan: 'monthly' | 'quarterly' | 'annual';
  status: 'active' | 'expired' | 'cancelled';
  started_at: string;
  expires_at: string;
  auto_renew: boolean;
  created_at: string;
  virtual_numbers?: VirtualNumber;
};

export type ApiKey = {
  id: string;
  user_id: string;
  name: string;
  key_hash: string;
  key_prefix: string;
  is_active: boolean;
  last_used_at: string | null;
  created_at: string;
};

export type SupportTicket = {
  id: string;
  user_id: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  created_at: string;
  updated_at: string;
};
