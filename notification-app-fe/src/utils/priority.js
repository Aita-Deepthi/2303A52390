// Categorical hierarchy weights: Placement > Result > Event
const CATEGORY_WEIGHTS = {
  placement: 3,
  result: 2,
  event: 1
};

/**
 * Derives an exact absolute priority matrix sorting metric for a given notification block.
 */
export function calculatePriorityScore(notification) {
  const type = (notification.notification_type || '').toLowerCase();
  const weight = CATEGORY_WEIGHTS[type] || 0;
  
  // Extract numerical millisecond epoch variance from timestamp text
  const recencyTime = new Date(notification.timestamp).getTime() || 0;
  
  return weight * recencyTime;
}