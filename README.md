# ⚡ Smart Energy Meter with Automatic Power Theft Detection (IoT + Dashboard)

## 📌 Overview

The **Smart Energy Meter with Automatic Power Theft Detection** is an IoT-enabled system that monitors electrical parameters in real time and detects unauthorized power usage.

This project integrates **embedded systems with a cloud-connected dashboard**, enabling users to track energy consumption, visualize analytics, and receive alerts remotely.

---

## 🎯 Objectives

* Monitor **voltage, current, power, and energy consumption** in real time
* Detect **power theft and abnormal usage**
* Enable **remote monitoring through a web dashboard**
* Provide **automated alerts and safety mechanisms**
* Build a **scalable and practical IoT-based solution**

---

## 🧩 System Architecture

```id="arch-final"
Sensors → Arduino UNO → ESP8266 → Firebase → Next.js Dashboard
                              ↓
                        Alert System (UI + Buzzer)
                              ↓
                         Relay Control (Auto Cutoff)
```

---

## 🔧 Hardware Components

* Arduino UNO
* Voltage Sensor (ZMPT101B)
* Current Sensor (ACS712)
* ESP8266 (Wi-Fi Module)
* 16×2 LCD Display (optional)
* Relay Module
* Buzzer
* Magnetic Switch (Tamper Detection)

---

## 💻 Tech Stack

### 🌐 Frontend

* Next.js
* Tailwind CSS
* Recharts

### ☁️ Backend / Cloud

* Firebase (Realtime Database / Firestore)

### 📡 IoT Communication

* ESP8266 using HTTP / Firebase SDK

### 🚀 Deployment

* Vercel (Frontend Hosting)

---

## 🧠 Working Principle

### 1. Data Acquisition

* Sensors continuously measure voltage and current

### 2. Processing

* Arduino calculates:

  * Power (W)
  * Energy (kWh)

### 3. Data Transmission

* ESP8266 sends real-time data to Firebase

### 4. Dashboard Visualization

* Next.js dashboard displays:

  * Live energy data
  * Usage trends
  * Theft status

### 5. Theft Detection & Response

* Overload detection
* Voltage-current mismatch
* Tamper detection

**Automated actions:**

* Trigger buzzer
* Disconnect load via relay
* Display alerts on dashboard

---

## 📊 Dashboard Features

### 👤 Consumer Dashboard

* Real-time energy monitoring
* Voltage, current, power display
* Energy consumption graphs
* Theft detection alerts
* Estimated billing

### 🔔 Alerts

* Real-time theft detection alerts
* Overload warnings
* Status updates

### 📈 Analytics

* Daily and monthly usage trends
* Peak consumption insights

---

## 📊 Data Format (Example)

```json id="data-final"
{
  "meter_id": "M001",
  "voltage": 220,
  "current": 5.2,
  "power": 1144,
  "energy": 12.5,
  "theft": false,
  "timestamp": "2026-04-16T10:30:00Z"
}
```

---

## 🚀 Key Features

* ✅ Real-time IoT-based monitoring
* ✅ Cloud-connected dashboard
* ✅ Automatic theft detection
* ✅ Remote alerts and visualization
* ✅ Load disconnection for safety
* ✅ Clean and scalable architecture

---

## 🎯 Project Significance

* Reduces **electricity theft and losses**
* Enables **real-time monitoring and control**
* Improves **billing transparency and accuracy**
* Demonstrates a **full-stack IoT + cloud solution**

---

## 👨‍💻 Contributors

* Sarthak Satyam (Dashboard & Cloud Integration)
* Dibyajyoti Barik (Hardware & Embedded System)

---

## 📌 Conclusion

This project transforms a traditional energy meter into a **smart, connected system** by integrating IoT, cloud computing, and real-time dashboards. It provides a strong foundation for future **smart energy and grid solutions**.

---

## 📄 License

This project is developed for academic and research purposes.
