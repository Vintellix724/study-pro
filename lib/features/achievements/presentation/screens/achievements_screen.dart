// FILE: lib/features/achievements/presentation/screens/achievements_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_strings.dart';

class AchievementsScreen extends ConsumerWidget {
  const AchievementsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    // Mock achievements for demo
    final achievements = [
      {'title': 'Early Bird', 'desc': 'Subah 5 baje padhai shuru ki', 'unlocked': true},
      {'title': 'Consistent', 'desc': '7 din ki streak poori ki', 'unlocked': true},
      {'title': 'Scholar', 'desc': '1000 minutes padhai ki', 'unlocked': false},
      {'title': 'Night Owl', 'desc': 'Raat 12 baje ke baad padhai ki', 'unlocked': false},
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Text("Achievements"),
      ),
      body: GridView.builder(
        padding: const EdgeInsets.all(20),
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 2,
          crossAxisSpacing: 16,
          mainAxisSpacing: 16,
          childAspectRatio: 0.8,
        ),
        itemCount: achievements.length,
        itemBuilder: (context, index) {
          final achievement = achievements[index];
          final isUnlocked = achievement['unlocked'] as bool;

          return Card(
            color: isUnlocked ? Colors.white : Colors.grey[200],
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Opacity(
                    opacity: isUnlocked ? 1.0 : 0.3,
                    child: Icon(
                      Icons.emoji_events,
                      size: 64,
                      color: isUnlocked ? AppColors.accent : Colors.grey,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    achievement['title'] as String,
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: isUnlocked ? Colors.black : Colors.grey,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    achievement['desc'] as String,
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 12,
                      color: isUnlocked ? Colors.grey[600] : Colors.grey,
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}
// END: lib/features/achievements/presentation/screens/achievements_screen.dart
// NEXT: lib/features/settings/presentation/screens/settings_screen.dart
