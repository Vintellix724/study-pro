// FILE: test/core/services/gamification_service_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:study_pro/core/services/gamification_service.dart';

void main() {
  late GamificationService service;

  setUp(() {
    service = GamificationService();
  });

  group('GamificationService Tests', () {
    test('calculateCoins should return 10 coins for 60 minutes', () {
      expect(service.calculateCoins(60), 10);
    });

    test('calculateCoins should return 0 for negative minutes', () {
      expect(service.calculateCoins(-10), 0);
    });

    test('calculateLevel should return level 1 for 0 minutes', () {
      expect(service.calculateLevel(0), 1);
    });

    test('calculateLevel should return level 2 for 150 minutes', () {
      expect(service.calculateLevel(150), 2);
    });

    test('checkStreakStatus should return 1 if last study was yesterday', () {
      final now = DateTime(2023, 10, 12);
      final yesterday = DateTime(2023, 10, 11);
      expect(service.checkStreakStatus(yesterday, now), 1);
    });

    test('checkStreakStatus should return -1 if last study was 2 days ago', () {
      final now = DateTime(2023, 10, 12);
      final twoDaysAgo = DateTime(2023, 10, 10);
      expect(service.checkStreakStatus(twoDaysAgo, now), -1);
    });
  });
}
// END: test/core/services/gamification_service_test.dart
// NEXT: functions/index.js
