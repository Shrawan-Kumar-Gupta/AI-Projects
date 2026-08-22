#!/usr/bin/env node

/**
 * Nepal Legal AI - Backend Test Script
 * Run this to verify backend is working correctly
 * 
 * Usage: node test-backend.js
 */

import axios from 'axios';

const API_URL = 'http://localhost:5000';
const TIMEOUT = 10000;

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testHealth() {
  try {
    log('\n📡 Testing /health endpoint...', 'blue');
    const response = await axios.get(`${API_URL}/health`, { timeout: TIMEOUT });
    
    if (response.data.status === 'OK') {
      log('✅ Health check passed', 'green');
      return true;
    } else {
      log('❌ Health check returned unexpected response', 'red');
      return false;
    }
  } catch (error) {
    log(`❌ Health check failed: ${error.message}`, 'red');
    log('   Is backend running on port 5000?', 'yellow');
    return false;
  }
}

async function testMessage() {
  try {
    log('\n💬 Testing /api/chat endpoint...', 'blue');
    const response = await axios.post(`${API_URL}/api/chat`, 
      { message: 'What is Nepal?' },
      { timeout: TIMEOUT }
    );
    
    if (response.data.response) {
      log('✅ Chat endpoint works', 'green');
      log(`   Response preview: ${response.data.response.substring(0, 100)}...`, 'green');
      return true;
    } else {
      log('❌ No response received', 'red');
      return false;
    }
  } catch (error) {
    if (error.response?.status === 500) {
      const errorMsg = error.response.data.error;
      if (errorMsg.includes('API key')) {
        log(`❌ API Key Error: ${errorMsg}`, 'red');
        log('   Make sure OPENROUTER_API_KEY is set in server/.env', 'yellow');
      } else {
        log(`❌ Backend Error: ${errorMsg}`, 'red');
      }
    } else {
      log(`❌ Chat test failed: ${error.message}`, 'red');
    }
    return false;
  }
}

async function testEmptyMessage() {
  try {
    log('\n🔍 Testing empty message validation...', 'blue');
    const response = await axios.post(`${API_URL}/api/chat`, 
      { message: '' },
      { timeout: TIMEOUT }
    );
    
    log('❌ Should have rejected empty message', 'red');
    return false;
  } catch (error) {
    if (error.response?.status === 400) {
      log('✅ Empty message validation works', 'green');
      return true;
    } else {
      log(`❌ Unexpected error: ${error.message}`, 'red');
      return false;
    }
  }
}

async function runTests() {
  log('\n🚀 Nepal Legal AI - Backend Test Suite', 'blue');
  log('=' .repeat(50), 'blue');
  
  const results = [];
  
  results.push(await testHealth());
  results.push(await testEmptyMessage());
  results.push(await testMessage());
  
  log('\n' + '='.repeat(50), 'blue');
  const passed = results.filter(r => r).length;
  const total = results.length;
  
  if (passed === total) {
    log(`✅ ALL TESTS PASSED (${passed}/${total})`, 'green');
    log('\n🎉 Backend is working correctly!', 'green');
    process.exit(0);
  } else {
    log(`⚠️  SOME TESTS FAILED (${passed}/${total})`, 'red');
    log('\n📋 Troubleshooting:', 'yellow');
    log('1. Is backend running? (cd server && npm run dev)', 'yellow');
    log('2. Is .env file in server/ folder?', 'yellow');
    log('3. Is OPENROUTER_API_KEY set in .env?', 'yellow');
    log('4. Is the API key valid?', 'yellow');
    process.exit(1);
  }
}

runTests().catch(error => {
  log(`\n💥 Test suite error: ${error.message}`, 'red');
  process.exit(1);
});
