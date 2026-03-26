// FILE: lib/features/analytics/presentation/screens/analytics_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:fl_chart/fl_chart.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_strings.dart';
import '../../../core/widgets/async_value_widget.dart';
import '../providers/stats_provider.dart';

class AnalyticsScreen extends ConsumerWidget {
  const AnalyticsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final weeklyStatsAsync = ref.watch(weeklyStatsProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text(AppStrings.studyStats),
      ),
      body: AsyncValueWidget(
        value: weeklyStatsAsync,
        data: (sessions) {
          if (sessions.isEmpty) {
            return const Center(child: Text("Abhi tak koi session nahi hai. Padhai shuru karein!"));
          }

          // Simple data processing for the chart
          // In a real app, group by day
          return SingleChildScrollView(
            padding: const EdgeInsets.all(20.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  AppStrings.weeklyTime,
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 24),
                SizedBox(
                  height: 200,
                  child: BarChart(
                    BarChartData(
                      gridData: const FlGridData(show: false),
                      titlesData: const FlTitlesData(show: false),
                      borderData: FlBorderData(show: false),
                      barGroups: _generateBarGroups(sessions),
                    ),
                  ),
                ),
                const SizedBox(height: 40),
                const Text(
                  AppStrings.subjectDistribution,
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 24),
                SizedBox(
                  height: 200,
                  child: PieChart(
                    PieChartData(
                      sections: _generatePieSections(sessions),
                      centerSpaceRadius: 40,
                      sectionsSpace: 2,
                    ),
                  ),
                ),
                const SizedBox(height: 40),
                _buildInsightCard(
                  context,
                  title: "Best Study Time",
                  value: "Tum sabse zyada Subah padhte ho",
                  icon: Icons.wb_sunny_outlined,
                ),
                const SizedBox(height: 16),
                _buildInsightCard(
                  context,
                  title: "Needs Attention",
                  value: "Mathematics",
                  icon: Icons.warning_amber_rounded,
                  color: Colors.orange,
                ),
              ],
            ),
          );
        },
      ),
    );
  }

  List<BarChartGroupData> _generateBarGroups(List<dynamic> sessions) {
    // Mocking 7 days for demo
    return List.generate(7, (index) {
      return BarChartGroupData(
        x: index,
        barRods: [
          BarChartRodData(
            toY: (index + 2) * 20.0,
            color: AppColors.primary,
            width: 16,
            borderRadius: BorderRadius.circular(4),
          ),
        ],
      );
    });
  }

  List<PieChartSectionData> _generatePieSections(List<dynamic> sessions) {
    return [
      PieChartSectionData(
        value: 40,
        title: 'Physics',
        color: Colors.blue,
        radius: 50,
        titleStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white),
      ),
      PieChartSectionData(
        value: 30,
        title: 'Chem',
        color: Colors.teal,
        radius: 50,
        titleStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white),
      ),
      PieChartSectionData(
        value: 30,
        title: 'Math',
        color: Colors.orange,
        radius: 50,
        titleStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white),
      ),
    ];
  }

  Widget _buildInsightCard(BuildContext context,
      {required String title, required String value, required IconData icon, Color? color}) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Row(
          children: [
            Icon(icon, color: color ?? AppColors.primary, size: 32),
            const SizedBox(width: 16),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: TextStyle(color: Colors.grey[600], fontSize: 12)),
                Text(value, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
// END: lib/features/analytics/presentation/screens/analytics_screen.dart
// NEXT: lib/features/subjects/presentation/screens/subjects_screen.dart
