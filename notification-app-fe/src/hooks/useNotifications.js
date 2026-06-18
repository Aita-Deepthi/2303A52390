import { useState, useEffect, useCallback } from 'react';
import { calculatePriorityScore } from '../utils/priority';
import { logAPI } from '../utils/logger';

export function useNotifications() {
  const [token, setToken] = useState(localStorage.getItem('eval_token') || '');
  const [allNotifications, setAllNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sliceLimit, setSliceLimit] = useState(10);

  const authenticateSystem = async (payloadData) => {
    setLoading(true);
    try {
      const response = await fetch('http://4.224.186.213/evaluation-service/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: payloadData.email,
          name: payloadData.name,
          rollNo: payloadData.rollNo,
          accessCode: payloadData.accessCode,
          clientID: payloadData.clientID,
          clientSecret: payloadData.clientSecret
        })
      });
      
      if (!response.ok) throw new Error(`Auth Error Status: ${response.status}`);
      
      const data = await response.json();
      localStorage.setItem('eval_token', data.access_token);
      localStorage.setItem('eval_client_id', payloadData.clientID);
      localStorage.setItem('eval_client_secret', payloadData.clientSecret);
      
      setToken(data.access_token);
      await logAPI('info', 'auth', 'System authentication tokens received successfully.');
    } catch (err) {
      alert(`Authentication Failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotificationPipeline = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const response = await fetch('http://4.224.186.213/evaluation-service/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) throw new Error(`Fetch Error Status: ${response.status}`);
      const data = await response.json();
      const rawList = data.notifications || [];

      const scoredData = rawList.map(item => ({
        ...item,
        priorityScore: calculatePriorityScore({
          notification_type: item.Type,
          timestamp: item.Timestamp
        })
      }));

      const sortedData = scoredData.sort((a, b) => b.priorityScore - a.priorityScore);
      setAllNotifications(sortedData);
      
      await logAPI('info', 'api', 'Downloaded and sorted data stream successfully.');
    } catch (err) {
      await logAPI('error', 'api', `Pipeline operational exception: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchNotificationPipeline();
    }
  }, [token, fetchNotificationPipeline]);

  // Compute slice purely on render frame to prevent useEffect cascading render errors
  const priorityTopN = allNotifications.slice(0, sliceLimit);

  return {
    token,
    allNotifications,
    priorityTopN,
    loading,
    sliceLimit,
    setSliceLimit,
    authenticateSystem,
    refreshFeed: fetchNotificationPipeline
  };
}