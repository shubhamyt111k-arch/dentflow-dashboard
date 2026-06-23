import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VITE_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables'
  )
}

const supabase = createClient(supabaseUrl, serviceRoleKey)

const INDIAN_NAMES = [
  'Aarav Sharma',
  'Vivaan Patel',
  'Aditya Iyer',
  'Vihaan Reddy',
  'Arjun Nair',
  'Sai Kumar',
  'Krishna Gupta',
  'Ishaan Joshi',
  'Rohan Mehta',
  'Kabir Singh',
  'Ananya Rao',
  'Diya Verma',
  'Saanvi Pillai',
  'Aadhya Bhatt',
  'Myra Desai',
]

function randomPhone() {
  const prefix = ['6', '7', '8', '9'][Math.floor(Math.random() * 4)]
  let rest = ''
  for (let i = 0; i < 9; i++) {
    rest += Math.floor(Math.random() * 10)
  }
  return `+91${prefix}${rest}`
}

async function seed() {
  const { data: clinic, error: clinicError } = await supabase
    .from('clinics')
    .insert({ name: 'Test Clinic - Seed' })
    .select('id')
    .single()

  if (clinicError) {
    throw new Error(`Failed to insert clinic: ${clinicError.message}`)
  }

  console.log(`Created clinic ${clinic.id}`)

  const leads = INDIAN_NAMES.map((name, index) => ({
    clinic_id: clinic.id,
    name,
    phone: randomPhone(),
    status: index < 3 ? 'inactive' : 'active',
  }))

  const { data: insertedLeads, error: leadsError } = await supabase
    .from('leads')
    .insert(leads)
    .select('id')

  if (leadsError) {
    throw new Error(`Failed to insert leads: ${leadsError.message}`)
  }

  console.log(`Inserted ${insertedLeads.length} leads`)
}

seed()
