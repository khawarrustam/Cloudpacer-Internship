/**
 * CONTROLLER LAYER — Auth routes (MVC Pattern).
 * Mounted in `server.js` with `app.use('/auth', authRouter)`.
 */

import { Router } from 'express';

import { createUserInFirebase } from '../models/userModel.js';
import { authResponse, SignupRequest } from '../views/authViews.js';
import { HttpError, parseBody } from '../views/httpError.js';

const router = Router();
const LINE = '='.repeat(60);
const DASH = '-'.repeat(60);

/**
 * Sign up a new user in Firebase.
 * Returns the generated UID and a custom JWT token.
 */
router.post('/signup', async (req, res) => {
  const body = parseBody(SignupRequest, req.body);

  console.log(`\n${LINE}`);
  console.log('📥 [MVC] REQUEST RECEIVED');
  console.log(LINE);
  console.log('   📂 File    : src/controllers/authController.js');
  console.log('   🔧 Function: signup()');
  console.log('   🌐 Route   : POST /auth/signup');
  console.log(`   📧 Email   : ${body.email}`);
  console.log(`   👤 Name    : ${body.display_name}`);
  console.log(`   🔑 Password: ${'*'.repeat(body.password.length)} (${body.password.length} chars)`);
  console.log(DASH);
  console.log('   ➡️  STEP 1: Controller → calling Model (userModel.js)');
  console.log('              Function: createUserInFirebase()');
  console.log(DASH);

  try {
    const userData = await createUserInFirebase({
      email: body.email,
      password: body.password,
      displayName: body.display_name,
    });

    console.log(DASH);
    console.log('   ✅ STEP 2: Model returned user data to Controller');
    console.log(`              UID   : ${userData.uid}`);
    console.log(`              Email : ${userData.email}`);
    console.log(`              Token : ${userData.token.slice(0, 30)}...`);
    console.log(DASH);
    console.log('   ➡️  STEP 3: Controller → building authResponse (View)');
    console.log('              File: src/views/authViews.js → authResponse');

    const response = authResponse({ ...userData, message: 'User created successfully' });

    console.log(DASH);
    console.log('   📤 STEP 4: Sending Response back to Client');
    console.log('              Status : 201 Created');
    console.log(`              UID    : ${response.uid}`);
    console.log(`              Message: ${response.message}`);
    console.log(`${LINE}\n`);

    res.status(201).json(response);
  } catch (error) {
    if (error instanceof HttpError) {
      console.log(DASH);
      console.log('   ❌ ERROR caught in Controller!');
      console.log(`      Status Code: ${error.status}`);
      console.log(`      Detail     : ${error.detail}`);
      console.log(`${LINE}\n`);
    }
    throw error;
  }
});

export default router;
