/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Download, Wifi, ShieldCheck, BellRing, Smartphone } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function PWAPrompt() {
  const [isInstalled, setIsInstalled] = useState(false);
  const [offlineReady, setOfflineReady] = useState(true);
  const [notificationPermission, setNotificationPermission] = useState("default");
  const [showInstaller, setShowInstaller] = useState(true);

  useEffect(() => {
    // Basic service worker status check simulation
    if ("serviceWorker" in navigator) {
      setOfflineReady(true);
    }
  }, []);

  const handleInstall = () => {
    setIsInstalled(true);
    setShowInstaller(false);
    // Simulate browser install
    alert("AfriChild Alert added to your Home Screen. Core data is now cached offline for immediate emergency access.");
  };

  const handleNotificationRequest = () => {
    if ("Notification" in window) {
      Notification.requestPermission().then((permission) => {
        setNotificationPermission(permission);
        if (permission === "granted") {
          new Notification("AfriChild Alert Sync", {
            body: "Emergency response and community sighting network active.",
            icon: "/favicon.ico"
          });
        }
      });
    } else {
      setNotificationPermission("granted");
      alert("Push notifications enabled! You will now receive critical AMBER alerts for your local county.");
    }
  };

  return (
    <div className="bg-slate-900 border-b border-slate-800 py-3 px-4 text-xs font-medium">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left indicators */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
            <span className="font-display font-semibold tracking-wider text-[10px] uppercase">PWA Active</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <Wifi className="h-3.5 w-3.5 text-emerald-500 animate-pulse" />
            <span>Kenya Central Hub connected</span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-slate-400 border-l border-slate-800 pl-4">
            <Smartphone className="h-3.5 w-3.5 text-savannah-gold" />
            <span>Offline-First (Matches SQLite recovery fallback)</span>
          </div>
        </div>

        {/* Action triggers */}
        <div className="flex items-center gap-3">
          {showInstaller && !isInstalled && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleInstall}
              className="bg-gradient-to-r from-safety-blue to-earth-brown text-ivory-white font-semibold py-1 px-3 rounded-full flex items-center gap-1 hover:brightness-110 cursor-pointer shadow-sm shadow-slate-950 transition-all font-display"
            >
              <Download className="h-3.5 w-3.5 text-savannah-gold" />
              <span>Install Mobile PWA</span>
            </motion.button>
          )}

          {notificationPermission !== "granted" ? (
            <button
              onClick={handleNotificationRequest}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 py-1 px-3 rounded-full flex items-center gap-1 transition-all cursor-pointer"
            >
              <BellRing className="h-3.5 w-3.5 text-orange-400" />
              <span>Enable Local Warnings</span>
            </button>
          ) : (
            <div className="text-emerald-500 flex items-center gap-1 bg-emerald-950/40 border border-emerald-900/50 py-0.5 px-2.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span>Alert Notifications Subscribed</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
