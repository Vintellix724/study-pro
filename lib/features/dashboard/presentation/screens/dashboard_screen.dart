import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';

// --- Models ---

class Task {
  final String id;
  final String title;
  final String subject;
  final String chapter;
  final bool isCompleted;
  final String dueDate;

  const Task({
    required this.id,
    required this.title,
    required this.subject,
    required this.chapter,
    this.isCompleted = false,
    required this.dueDate,
  });

  Task copyWith({bool? isCompleted}) {
    return Task(
      id: id,
      title: title,
      subject: subject,
      chapter: chapter,
      isCompleted: isCompleted ?? this.isCompleted,
      dueDate: dueDate,
    );
  }
}

class Subject {
  final String id;
  final String title;
  final Color color;
  final int totalMinutes;

  const Subject({
    required this.id,
    required this.title,
    required this.color,
    required this.totalMinutes,
  });
}

// --- State Management (Riverpod) ---

class DashboardState {
  final int studiedMinutes;
  final int goalMinutes;
  final int streak;
  final List<Task> tasks;
  final List<Subject> subjects;

  DashboardState({
    this.studiedMinutes = 145,
    this.goalMinutes = 180,
    this.streak = 5,
    required this.tasks,
    required this.subjects,
  });

  double get progress => (studiedMinutes / goalMinutes).clamp(0.0, 1.0);

  DashboardState copyWith({
    int? studiedMinutes,
    List<Task>? tasks,
  }) {
    return DashboardState(
      studiedMinutes: studiedMinutes ?? this.studiedMinutes,
      goalMinutes: goalMinutes,
      streak: streak,
      tasks: tasks ?? this.tasks,
      subjects: subjects,
    );
  }
}

class DashboardNotifier extends StateNotifier<DashboardState> {
  DashboardNotifier() : super(DashboardState(
    tasks: [
      const Task(id: '1', title: 'Review Schrödinger Equation', subject: 'Quantum Physics', chapter: 'Wave Mechanics', dueDate: 'Today, 2:00 PM'),
      const Task(id: '2', title: 'Solve Integration Problems', subject: 'Advanced Calculus', chapter: 'Triple Integrals', isCompleted: true, dueDate: 'Today, 4:30 PM'),
      const Task(id: '3', title: 'Memorize Functional Groups', subject: 'Organic Chemistry', chapter: 'Hydrocarbons', dueDate: 'Tomorrow, 10:00 AM'),
    ],
    subjects: [
      const Subject(id: '1', title: 'Quantum Physics', color: Colors.purple, totalMinutes: 450),
      const Subject(id: '2', title: 'Advanced Calculus', color: Colors.orange, totalMinutes: 600),
      const Subject(id: '3', title: 'Organic Chemistry', color: Colors.green, totalMinutes: 380),
    ],
  ));

  void toggleTask(String id) {
    state = state.copyWith(
      tasks: state.tasks.map((t) => t.id == id ? t.copyWith(isCompleted: !t.isCompleted) : t).toList(),
    );
  }
}

final dashboardProvider = StateNotifierProvider<DashboardNotifier, DashboardState>((ref) {
  return DashboardNotifier();
});

// --- UI Components ---

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  String _getGreeting() {
    final hour = DateTime.now().hour;
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }

  Color _getProgressColor(double progress) {
    if (progress < 0.4) return Colors.red;
    if (progress < 0.8) return Colors.amber;
    return Colors.green;
  }

  String _getSmartSuggestion(double progress) {
    if (progress < 0.2) return "Ready to start? A short 25-min session can get the momentum going! 🚀";
    if (progress < 0.5) return "You're doing great! Try focusing on your most challenging subject now. 🧠";
    if (progress < 0.8) return "Almost there! You've got this. Keep that streak alive! 🔥";
    return "Goal achieved! Consider a light review or take a well-deserved break. 🌟";
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(dashboardProvider);
    
    return Scaffold(
      backgroundColor: const Color(0xFF0A0A0B),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // 1. GREETING HEADER
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${_getGreeting()},',
                        style: const TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.bold),
                      ),
                      const Text(
                        'Ansar 👋',
                        style: TextStyle(color: Colors.deepPurpleAccent, fontSize: 28, fontWeight: FontWeight.bold, fontStyle: FontStyle.italic),
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          const Icon(Icons.local_fire_department, color: Colors.orange, size: 20),
                          const SizedBox(width: 4),
                          Text(
                            '${state.streak} Day Streak',
                            style: const TextStyle(color: Colors.orange, fontWeight: FontWeight.bold),
                          ),
                        ],
                      ),
                    ],
                  ),
                  const CircleAvatar(
                    radius: 25,
                    backgroundImage: NetworkImage('https://picsum.photos/seed/user/100/100'),
                  ),
                ],
              ),
              const SizedBox(height: 30),

              // 2. DAILY GOAL CARD
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.05),
                  borderRadius: BorderRadius.circular(24),
                  border: Border.all(color: Colors.white.withOpacity(0.1)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      "Today's Goal",
                      style: TextStyle(color: Colors.deepPurpleAccent, fontWeight: FontWeight.bold, letterSpacing: 1.2),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Text(
                          '${state.studiedMinutes ~/ 60}h ${state.studiedMinutes % 60}m',
                          style: const TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.bold),
                        ),
                        Text(
                          '/ ${state.goalMinutes ~/ 60}h',
                          style: TextStyle(color: Colors.white.withOpacity(0.5), fontSize: 18),
                        ),
                      ],
                    ),
                    const SizedBox(height: 20),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(10),
                      child: LinearProgressIndicator(
                        value: state.progress,
                        minHeight: 12,
                        backgroundColor: Colors.white.withOpacity(0.1),
                        valueColor: AlwaysStoppedAnimation<Color>(_getProgressColor(state.progress)),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Align(
                      alignment: Alignment.centerRight,
                      child: Text(
                        '${(state.progress * 100).toInt()}% Completed',
                        style: TextStyle(color: _getProgressColor(state.progress), fontWeight: FontWeight.bold),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              // 3. QUICK ACTION BUTTONS
              Row(
                children: [
                  _buildActionButton(context, Icons.play_arrow, 'Start Focus', Colors.deepPurpleAccent),
                  const SizedBox(width: 12),
                  _buildActionButton(context, Icons.add, 'Add Task', Colors.white.withOpacity(0.05)),
                  const SizedBox(width: 12),
                  _buildActionButton(context, Icons.book, 'Subjects', Colors.white.withOpacity(0.05)),
                ],
              ),
              const SizedBox(height: 32),

              // 4. TODAY'S TASKS
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    "Today's Tasks",
                    style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  TextButton(
                    onPressed: () {},
                    child: const Text('View All', style: TextStyle(color: Colors.deepPurpleAccent)),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              ...state.tasks.take(3).map((task) => _buildTaskItem(ref, task)),
              const SizedBox(height: 32),

              // 5. MINI STATS & SUGGESTION
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Container(
                      padding: const EdgeInsets.all(20),
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.05),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('PERFORMANCE', style: TextStyle(color: Colors.grey, fontSize: 10, fontWeight: FontWeight.bold)),
                          const SizedBox(height: 16),
                          _buildMiniStat(Icons.timer_outlined, 'Time', '${state.studiedMinutes}m', Colors.deepPurpleAccent),
                          const SizedBox(height: 12),
                          _buildMiniStat(Icons.bolt, 'Sessions', '08', Colors.green),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Container(
                      padding: const EdgeInsets.all(20),
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          colors: [Colors.deepPurpleAccent.withOpacity(0.1), Colors.fuchsia.withOpacity(0.1)],
                        ),
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: Colors.deepPurpleAccent.withOpacity(0.2)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Row(
                            children: [
                              Icon(Icons.lightbulb_outline, color: Colors.deepPurpleAccent, size: 18),
                              SizedBox(width: 8),
                              Text('Suggestion', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 12)),
                            ],
                          ),
                          const SizedBox(height: 12),
                          Text(
                            _getSmartSuggestion(state.progress),
                            style: const TextStyle(color: Colors.white70, fontSize: 12, fontStyle: FontStyle.italic),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildActionButton(BuildContext context, IconData icon, String label, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 20),
        decoration: BoxDecoration(
          color: color,
          borderRadius: BorderRadius.circular(20),
          boxShadow: color == Colors.deepPurpleAccent 
            ? [BoxShadow(color: color.withOpacity(0.3), blurRadius: 10, offset: const Offset(0, 4))]
            : null,
        ),
        child: Column(
          children: [
            Icon(icon, color: Colors.white, size: 28),
            const SizedBox(height: 8),
            Text(label, style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
          ],
        ),
      ),
    );
  }

  Widget _buildTaskItem(WidgetRef ref, Task task) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.05),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        children: [
          GestureDetector(
            onTap: () => ref.read(dashboardProvider.notifier).toggleTask(task.id),
            child: Container(
              width: 24,
              height: 24,
              decoration: BoxDecoration(
                color: task.isCompleted ? Colors.green : Colors.transparent,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: task.isCompleted ? Colors.green : Colors.white24, width: 2),
              ),
              child: task.isCompleted ? const Icon(Icons.check, color: Colors.white, size: 16) : null,
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  task.title,
                  style: TextStyle(
                    color: task.isCompleted ? Colors.grey : Colors.white,
                    fontWeight: FontWeight.bold,
                    decoration: task.isCompleted ? TextDecoration.lineThrough : null,
                  ),
                ),
                Text(
                  '${task.subject} • ${task.chapter}',
                  style: const TextStyle(color: Colors.grey, fontSize: 10),
                ),
              ],
            ),
          ),
          Text(
            task.dueDate,
            style: const TextStyle(color: Colors.white24, fontSize: 10),
          ),
        ],
      ),
    );
  }

  Widget _buildMiniStat(IconData icon, String label, String value, Color color) {
    return Row(
      children: [
        Icon(icon, color: color, size: 16),
        const SizedBox(width: 8),
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label.toUpperCase(), style: const TextStyle(color: Colors.grey, fontSize: 8, fontWeight: FontWeight.bold)),
            Text(value, style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
          ],
        ),
      ],
    );
  }
}
