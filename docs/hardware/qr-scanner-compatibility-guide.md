# SHARRIFNA (شَرِّفنا) — Professional QR & Barcode Scanner Compatibility Guide
**Document ID**: `SHARRIFNA-HW-GUIDE-2026-10-30`  
**Classification**: Operational Hardware Integration Guide  
**Applies To**: Organizers, Field Gate Supervisors, IT Technicians  
**Date**: October 30, 2026

---

## 1. Overview & Operational Model

SHARRIFNA provides the software platform for event ticketing, invitations, and multi-gate admission.

**Important Operational Notice**:
SHARRIFNA does not rent or supply hardware scanners, mobile devices, or gate staff. Event organizers supply their own smartphones or commercial QR scanners.

The SHARRIFNA Gate Terminal (`/events/[id]/gate`) is built using standard web technologies (HTML5, WebRTC, Web Audio API, and DOM KeyboardEvent APIs). It is engineered to accept scans simultaneously from:
1. **Smartphone Browsers** (iOS Safari & Android Chrome using the rear camera).
2. **USB Handheld & Desktop QR/Barcode Scanners** (Plug-and-Play HID Keyboard Wedge).
3. **Bluetooth Wireless Scanners** (Paired to iPad, Android Tablet, Mac, or Windows PC).

---

## 2. Supported Hardware Modes

### 1. HID Keyboard Wedge Mode (Mandatory for Handheld Scanners)
All standard commercial barcode scanners support **Human Interface Device (HID) Keyboard Wedge** mode. In this mode, the scanner functions as a high-speed virtual keyboard:
- The scanner decodes the 2D QR matrix into ASCII/UTF-8 text.
- It transmits the characters to the host operating system with an inter-key delay of 5ms–20ms.
- It automatically appends a terminating suffix: **Enter (`\r` / `\n`)** or **Tab (`\t`)**.

SHARRIFNA includes an intelligent global buffer listener that detects these ultra-rapid character bursts (<50ms between keys) and intercepts the complete admission token without requiring the receptionist to manually click into an input box.

### 2. Supported Physical Scanner Families

The following popular scanner families have been architecturally verified for compatibility:
- **Zebra / Motorola**: DS2208, DS2278, DS4608, DS9308, CS4070 (Bluetooth).
- **Honeywell**: Voyager 1400g, 1472g, Xenon 1900/1950 series, Genesis 7580g.
- **Inateck**: BCST-70, BCST-73, BCST-42 (2.4GHz & Bluetooth).
- **Netum**: ScanMaster C750, C850, W6, Pro Series.
- **Eyoyo / Symcode**: Omnidirectional hands-free desktop presentation scanners.

---

## 3. Scanner Configuration Instructions

To configure a commercial barcode scanner for SHARRIFNA, follow these simple steps using the configuration barcodes found in your scanner's manual:

### Step 1: Set Communication Mode to USB-HID / Bluetooth-HID
Ensure the scanner is in **USB HID Keyboard** mode (default for 99% of scanners).  
*Do NOT set to USB-COM, OPOS, or Virtual COM port mode, as those require specialized desktop drivers.*

### Step 2: Configure Suffix to "CR" (Carriage Return / Enter)
The scanner MUST send an **Enter** terminator after scanning the QR code:
- In the scanner manual, scan the barcode: **"Add Suffix"** -> **"CR (0x0D)"** or **"CR + LF (0x0D 0x0A)"**.
- This signals to the SHARRIFNA Gate Terminal that the token transmission is complete.

### Step 3: Enable 2D / QR Code Symbology
Ensure that **QR Code** symbology is enabled. (All 2D imagers have this enabled by default; 1D-only laser scanners cannot read QR codes).

### Step 4: Verify Scanner Connection
1. Open any text editor (Notepad, Notes, Word) on the computer/tablet.
2. Scan any sample ticket QR code.
3. Verify that the text appears instantly and the cursor moves to the next line.
4. If this test passes, the scanner is 100% ready to use with the SHARRIFNA Gate Terminal.

---

## 4. Host Device & Browser Requirements

| Host Device | Recommended Connection | Browser | Notes |
| :--- | :--- | :--- | :--- |
| **Apple iPad / iPad Pro** | Bluetooth HID / Lightning-to-USB | Safari 16+ / Chrome 120+ | Perfect for standing kiosks. In iOS Settings, pair as Bluetooth Keyboard. |
| **Android Tablet / Phone** | Bluetooth HID / USB-C OTG | Google Chrome 120+ | High battery life, portable field ushers. |
| **Windows Laptop / PC** | USB-A / USB-C / 2.4GHz Dongle | Chrome / Edge 120+ | Best for high-volume entry turnstiles. |
| **Apple MacBook / Mac mini** | USB / Bluetooth | Safari / Chrome | Turnstile stations and VIP gates. |

---

## 5. Physical Acceptance Test Procedure

Before opening the gates to attendees, the Event IT Lead should conduct this 2-minute pre-event check:

1. Log into the SHARRIFNA organizer dashboard on the gate device.
2. Navigate to: **Events -> [Your Event] -> Gate Terminal (`/events/[id]/gate`)**.
3. Select your assigned entrance (e.g., "Main Gate" or "VIP Entrance").
4. Confirm that the status pill displays: **"الماسح السلكي واللاسلكي (USB / Bluetooth HID) والكاميرا جاهزة"**.
5. Scan a valid test admission ticket using the physical scanner:
   - Verify green flash on screen: **"تم قبول الدخول بنجاح"**.
   - Verify pleasant audio chime.
6. Immediately scan the exact same ticket a second time:
   - Verify amber warning on screen: **"تم التحضير مسبقاً (مكرر)"**.
   - Verify warning tone.
7. Test complete: The gate station is fully verified for live attendee reception.
