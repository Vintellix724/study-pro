// FILE: lib/features/subjects/presentation/screens/subjects_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_strings.dart';
import '../../../core/widgets/async_value_widget.dart';
import '../presentation/providers/subjects_provider.dart';

class SubjectsScreen extends ConsumerWidget {
  const SubjectsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final subjectsAsync = ref.watch(subjectsStreamProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text(AppStrings.subjects),
        actions: [
          IconButton(
            icon: const Icon(Icons.add),
            onPressed: () => _showAddSubjectDialog(context, ref),
          ),
        ],
      ),
      body: AsyncValueWidget(
        value: subjectsAsync,
        data: (subjects) {
          if (subjects.isEmpty) {
            return const Center(child: Text("Koi subject nahi hai. Naya add karein!"));
          }

          return ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: subjects.length,
            itemBuilder: (context, index) {
              final subject = subjects[index];
              final color = Color(int.parse(subject.colorHex));

              return Card(
                margin: const EdgeInsets.only(bottom: 12),
                child: ListTile(
                  leading: CircleAvatar(
                    backgroundColor: color.withOpacity(0.1),
                    child: Icon(Icons.book, color: color),
                  ),
                  title: Text(subject.title, style: const TextStyle(fontWeight: FontWeight.bold)),
                  subtitle: Text("Target: ${subject.targetDailyMinutes} min/day"),
                  trailing: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        "${subject.totalMinutesSpent} min",
                        style: const TextStyle(fontWeight: FontWeight.bold),
                      ),
                      const Text("Total", style: TextStyle(fontSize: 10)),
                    ],
                  ),
                ),
              );
            },
          );
        },
      ),
    );
  }

  void _showAddSubjectDialog(BuildContext context, WidgetRef ref) {
    // Implementation for adding a subject
    // For now, just a placeholder
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text("Naya Subject"),
        content: const Text("Subject add karne ka form yahan aayega."),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text("Cancel")),
        ],
      ),
    );
  }
}
// END: lib/features/subjects/presentation/screens/subjects_screen.dart
// NEXT: lib/features/achievements/presentation/screens/achievements_screen.dart
