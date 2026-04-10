// Generate Health Passport ID - 11 digits only
const generateHealthPassportId = () => {
  const digits = '0123456789';
  let numericPart = '';
  for (let i = 0; i < 11; i++) {
    numericPart += digits.charAt(Math.floor(Math.random() * digits.length));
  }
  return numericPart;
};

// Generate JWT-like token for server authentication
const generateToken = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
    healthPassportId: user.healthPassportId,
    name: user.name
  };
  // Simple base64 encoding (in production, use real JWT)
  return 'karevo_' + btoa(JSON.stringify(payload)) + '_' + Date.now();
};

// Default test users with Health Passport IDs
const DEFAULT_USERS = [
  {
    id: 'user_admin001',
    email: 'admin@karevo.com',
    password: 'admin123',
    role: 'admin',
    name: 'Admin User',
    healthPassportId: generateHealthPassportId(),
    created_at: new Date().toISOString(),
    user_metadata: { name: 'Admin User', role: 'admin', healthPassportId: generateHealthPassportId() }
  },
  {
    id: 'user_doctor001',
    email: 'doctor@karevo.com',
    password: 'doctor123',
    role: 'doctor',
    name: 'Dr. Smith',
    healthPassportId: generateHealthPassportId(),
    created_at: new Date().toISOString(),
    user_metadata: { name: 'Dr. Smith', role: 'doctor', healthPassportId: generateHealthPassportId() }
  },
  {
    id: 'user_patient001',
    email: 'patient@karevo.com',
    password: 'patient123',
    role: 'patient',
    name: 'Olusegun',
    phone: '+2348031234567',
    address: '15 Adeyemi Street, Ogbomoso, Oyo State',
    bloodType: 'O+',
    healthPassportId: '12345678901',
    dateOfBirth: '1990-05-15',
    created_at: new Date().toISOString(),
    user_metadata: { name: 'Olusegun', role: 'patient', healthPassportId: '12345678901' }
  }
];

const getStoredUsers = () => {
  let stored = localStorage.getItem('karevo_users');
  
  // If no users exist, initialize with default test users
  if (!stored) {
    console.log('[Supabase] No users found, initializing with default test users');
    localStorage.setItem('karevo_users', JSON.stringify(DEFAULT_USERS));
    stored = JSON.stringify(DEFAULT_USERS);
  }
  
  console.log('[Supabase] Getting stored users:', JSON.parse(stored));
  return JSON.parse(stored);
};

const saveUsers = (users) => {
  console.log('[Supabase] Saving users to localStorage:', users);
  localStorage.setItem('karevo_users', JSON.stringify(users));
};

// Always get fresh users from localStorage
const getMockUsers = () => getStoredUsers();

export const supabase = {
  auth: {
    signUp: async ({ email, password, options }) => {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      console.log('[Supabase] SignUp attempt for:', email);
      
      // Get fresh users from localStorage
      const mockUsers = getMockUsers();
      
      const existingUser = mockUsers.find(u => u.email === email);
      if (existingUser) {
        console.log('[Supabase] User already exists:', email);
        throw new Error('User already exists');
      }
      
      const healthPassportId = generateHealthPassportId();
      
      const newUser = {
        id: 'user_' + Math.random().toString(36).substr(2, 9),
        email,
        healthPassportId,
        created_at: new Date().toISOString(),
        role: options?.data?.role || 'patient',
        name: options?.data?.name || email.split('@')[0],
        user_metadata: {
          name: options?.data?.name || email.split('@')[0],
          role: options?.data?.role || 'patient',
          healthPassportId
        }
      };
      
      // Save user with password
      const usersWithPassword = [...mockUsers, { ...newUser, password }];
      saveUsers(usersWithPassword);
      
      console.log('[Supabase] SignUp successful for:', email, 'User:', newUser);
      
      return {
        data: {
          user: newUser,
          session: {
            access_token: 'mock_token_' + newUser.id,
            user: newUser
          }
        },
        error: null
      };
    },
    
    signInWithPassword: async ({ email, password }) => {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      console.log('[Supabase] SignIn attempt for:', email);
      
      // Always refresh from localStorage to get latest users
      const mockUsers = getMockUsers();
      
      console.log('[Supabase] Available users:', mockUsers.map(u => ({ email: u.email, role: u.role, healthPassportId: u.healthPassportId })));
      
      // Find user by email and password
      const user = mockUsers.find(u => u.email === email && u.password === password);
      
      if (!user) {
        console.log('[Supabase] Login failed - user not found or password mismatch');
        throw new Error('Invalid login credentials');
      }
      
      console.log('[Supabase] Login successful for:', email, 'User:', user);
      
      const { password: _, ...userWithoutPassword } = user;
      
      return {
        data: {
          user: userWithoutPassword,
          session: {
            access_token: 'mock_token_' + user.id,
            user: userWithoutPassword
          }
        },
        error: null
      };
    },
    
    signOut: async () => {
      await new Promise(resolve => setTimeout(resolve, 300));
      return { error: null };
    },
    
    getSession: async () => {
      const storedUser = localStorage.getItem('supabase_user');
      const storedToken = localStorage.getItem('supabase_token');
      
      if (storedUser && storedToken) {
        return {
          data: {
            session: {
              user: JSON.parse(storedUser),
              access_token: storedToken
            }
          },
          error: null
        };
      }
      
      return { data: { session: null }, error: null };
    },
    
    onAuthStateChange: (callback) => {
      const storedUser = localStorage.getItem('supabase_user');
      const storedToken = localStorage.getItem('supabase_token');
      
      if (storedUser && storedToken) {
        callback('SIGNED_IN', {
          user: JSON.parse(storedUser),
          access_token: storedToken
        });
      } else {
        callback('SIGNED_OUT', null);
      }
      
      return {
        data: {
          subscription: {
            unsubscribe: () => {}
          }
        }
      };
    }
  }
};

export const storeSession = (user, token) => {
  localStorage.setItem('supabase_user', JSON.stringify(user));
  localStorage.setItem('supabase_token', token);
};

export const clearSession = () => {
  localStorage.removeItem('supabase_user');
  localStorage.removeItem('supabase_token');
};

export default supabase;
