
// Scripts for firebase and firebase messaging
importScripts("https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js");

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "task-achiever-l765x",
  "appId": "1:462297691842:web:ea272175306c90abbfed5b",
  "storageBucket": "task-achiever-l765x.appspot.com",
  "apiKey": "AIzaSyB_Bckgj6Y9OBQcngsLpKqsig8qt1HAMgI",
  "authDomain": "task-achiever-l765x.firebaseapp.com",
  "messagingSenderId": "462297691842"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Retrieve an instance of Firebase Messaging so that it can handle background messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log(
    "[firebase-messaging-sw.js] Received background message ",
    payload
  );
  // Customize notification here
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/icons/icon-192x192.png",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
