// Helper function to trigger achievement checks after user actions
export async function triggerAchievementCheck(userId: string): Promise<string[]> {
  try {
    const response = await fetch('/api/achievements/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });

    if (response.ok) {
      const data = await response.json();
      return data.newAchievements || [];
    }
  } catch (error) {
    console.error('Failed to check achievements:', error);
  }
  return [];
}

// Seed achievements when app starts
export async function seedAchievements(): Promise<void> {
  try {
    await fetch('/api/achievements/seed', {
      method: 'POST'
    });
  } catch (error) {
    console.error('Failed to seed achievements:', error);
  }
}