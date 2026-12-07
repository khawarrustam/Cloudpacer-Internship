/**
 * MODEL LAYER — Firebase Auth user creation (MVC Pattern).
 * Used by `src/controllers/authController.js`.
 */

import { getAuth } from 'firebase-admin/auth';

import { HttpError } from '../views/httpError.js';

export async function createUserInFirebase({ email, password, displayName }) {
  console.log('   📂 File    : src/models/userModel.js');
  console.log('   🔧 Function: createUserInFirebase()');
  console.log('   📣 ACTION  : Calling Firebase Auth SDK → auth.createUser()');
  console.log(`              email=${email}, display_name=${displayName}`);

  try {
    const auth = getAuth();
    const userRecord = await auth.createUser({ email, password, displayName });

    console.log('   ✅ Firebase created user successfully!');
    console.log(`              UID          : ${userRecord.uid}`);
    console.log(`              Email        : ${userRecord.email}`);
    console.log('   📣 ACTION  : Calling Firebase Auth SDK → auth.createCustomToken(uid)');

    // Note: In a real flow, the client logs in via the Firebase SDK to get an
    // ID token. Here we return a custom token for demonstration purposes.
    const token = await auth.createCustomToken(userRecord.uid);

    console.log('   ✅ Custom JWT token generated!');
    console.log('   ↩️  RETURNING: user object with uid, email, token to Controller');

    return { uid: userRecord.uid, email: userRecord.email, token };
  } catch (error) {
    console.log('   ❌ Firebase Error in userModel.js!');
    console.log(`      Exception: ${error.code ?? error.name}: ${error.message}`);
    throw new HttpError(400, error.message);
  }
}
