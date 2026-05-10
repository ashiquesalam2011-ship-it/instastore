
const Razorpay = require('razorpay');
console.log('Razorpay type:', typeof Razorpay);
const rzp = new Razorpay({ key_id: 'test', key_secret: 'test' });
console.log('RZP instance created');
