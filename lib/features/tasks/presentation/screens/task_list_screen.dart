import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:uuid/uuid.dart';
import 'package:intl/intl.dart';

// --- Models ---

enum TaskPriority { low, medium, high }

class StudyTask {
  final String id;
  final String title;
  final String subject;
  final DateTime date;
  final TimeOfDay? time;
  final bool isCompleted;
  final TaskPriority priority;

  StudyTask({
    required this.id,
    required this.title,
    required this.subject,
    required this.date,
    this.time,
    this.isCompleted = false,
    this.priority = TaskPriority.medium,
  });

  StudyTask copyWith({
    String? title,
    String? subject,
    DateTime? date,
    TimeOfDay? time,
    bool? isCompleted,
    TaskPriority? priority,
  }) {
    return StudyTask(
      id: id,
      title: title ?? this.title,
      subject: subject ?? this.subject,
      date: date ?? this.date,
      time: time ?? this.time,
      isCompleted: isCompleted ?? this.isCompleted,
      priority: priority ?? this.priority,
    );
  }

  // Helper for sorting
  int get priorityValue {
    switch (priority) {
      case TaskPriority.high: return 3;
      case TaskPriority.medium: return 2;
      case TaskPriority.low: return 1;
    }
  }
}

// --- State Management ---

class TaskNotifier extends StateNotifier<List<StudyTask>> {
  TaskNotifier() : super([]) {
    // Initial mock data
    _loadInitialData();
  }

  void _loadInitialData() {
    state = [
      StudyTask(
        id: const Uuid().v4(),
        title: 'Review Schrödinger Equation',
        subject: 'Quantum Physics',
        date: DateTime.now(),
        time: const TimeOfDay(hour: 14, minute: 0),
        priority: TaskPriority.high,
      ),
      StudyTask(
        id: const Uuid().v4(),
        title: 'Solve Integration Problems',
        subject: 'Advanced Calculus',
        date: DateTime.now(),
        time: const TimeOfDay(hour: 16, minute: 30),
        isCompleted: true,
        priority: TaskPriority.medium,
      ),
    ];
  }

  void addTask(StudyTask task) {
    state = [...state, task];
  }

  void updateTask(StudyTask updatedTask) {
    state = [
      for (final task in state)
        if (task.id == updatedTask.id) updatedTask else task
    ];
  }

  void deleteTask(String id) {
    state = state.where((task) => task.id != id).toList();
  }

  void toggleTask(String id) {
    state = [
      for (final task in state)
        if (task.id == id) task.copyWith(isCompleted: !task.isCompleted) else task
    ];
  }
}

final taskProvider = StateNotifierProvider<TaskNotifier, List<StudyTask>>((ref) {
  return TaskNotifier();
});

final selectedDateProvider = StateProvider<DateTime>((ref) => DateTime.now());

final filteredTasksProvider = Provider<List<StudyTask>>((ref) {
  final tasks = ref.watch(taskProvider);
  final selectedDate = ref.watch(selectedDateProvider);

  final filtered = tasks.where((task) {
    return task.date.year == selectedDate.year &&
           task.date.month == selectedDate.month &&
           task.date.day == selectedDate.day;
  }).toList();

  // Sort: Pending first, then by priority
  filtered.sort((a, b) {
    if (a.isCompleted != b.isCompleted) {
      return a.isCompleted ? 1 : -1;
    }
    return b.priorityValue.compareTo(a.priorityValue);
  });

  return filtered;
});

// --- UI Components ---

class TaskListScreen extends ConsumerWidget {
  const TaskListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final tasks = ref.watch(filteredTasksProvider);
    final selectedDate = ref.watch(selectedDateProvider);
    final completedCount = tasks.where((t) => t.isCompleted).length;
    final totalCount = tasks.length;
    final progress = totalCount > 0 ? completedCount / totalCount : 0.0;

    return Scaffold(
      backgroundColor: const Color(0xFF0A0A0B),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: const Text(
          "Today's Tasks",
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.filter_list, color: Colors.white70),
            onPressed: () {},
          ),
        ],
      ),
      body: Column(
        children: [
          // Date Selector
          _DateSelector(selectedDate: selectedDate),
          
          // Progress Section
          if (totalCount > 0)
            Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        "$completedCount of $totalCount completed",
                        style: const TextStyle(color: Colors.white70, fontSize: 12),
                      ),
                      Text(
                        "${(progress * 100).toInt()}%",
                        style: const TextStyle(color: Colors.deepPurpleAccent, fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(10),
                    child: LinearProgressIndicator(
                      value: progress,
                      minHeight: 8,
                      backgroundColor: Colors.white.withOpacity(0.05),
                      valueColor: const AlwaysStoppedAnimation<Color>(Colors.deepPurpleAccent),
                    ),
                  ),
                ],
              ),
            ),

          // Task List
          Expanded(
            child: tasks.isEmpty
                ? _EmptyState()
                : ListView.builder(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    itemCount: tasks.length,
                    itemBuilder: (context, index) {
                      final task = tasks[index];
                      return _TaskCard(task: task);
                    },
                  ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        backgroundColor: Colors.deepPurpleAccent,
        onPressed: () => Navigator.push(
          context,
          MaterialPageRoute(builder: (context) => const AddEditTaskScreen()),
        ),
        child: const Icon(Icons.add, color: Colors.white),
      ),
    );
  }
}

class _DateSelector extends ConsumerWidget {
  final DateTime selectedDate;
  const _DateSelector({required this.selectedDate});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return SizedBox(
      height: 100,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 12),
        itemCount: 14, // Show 2 weeks
        itemBuilder: (context, index) {
          final date = DateTime.now().add(Duration(days: index - 2));
          final isSelected = date.day == selectedDate.day &&
                             date.month == selectedDate.month &&
                             date.year == selectedDate.year;
          
          return GestureDetector(
            onTap: () => ref.read(selectedDateProvider.notifier).state = date,
            child: Container(
              width: 60,
              margin: const EdgeInsets.symmetric(horizontal: 8, vertical: 10),
              decoration: BoxDecoration(
                color: isSelected ? Colors.deepPurpleAccent : Colors.white.withOpacity(0.05),
                borderRadius: BorderRadius.circular(16),
                boxShadow: isSelected ? [BoxShadow(color: Colors.deepPurpleAccent.withOpacity(0.3), blurRadius: 10)] : null,
              ),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(
                    DateFormat('E').format(date).toUpperCase(),
                    style: TextStyle(color: isSelected ? Colors.white : Colors.white38, fontSize: 10, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    date.day.toString(),
                    style: TextStyle(color: isSelected ? Colors.white : Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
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

class _TaskCard extends ConsumerWidget {
  final StudyTask task;
  const _TaskCard({required this.task});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Dismissible(
      key: Key(task.id),
      direction: DismissDirection.endToStart,
      background: Container(
        alignment: Alignment.centerRight,
        padding: const EdgeInsets.only(right: 20),
        decoration: BoxDecoration(
          color: Colors.red.withOpacity(0.2),
          borderRadius: BorderRadius.circular(20),
        ),
        child: const Icon(Icons.delete, color: Colors.red),
      ),
      onDismissed: (_) => ref.read(taskProvider.notifier).deleteTask(task.id),
      child: GestureDetector(
        onTap: () => Navigator.push(
          context,
          MaterialPageRoute(builder: (context) => AddEditTaskScreen(task: task)),
        ),
        child: Container(
          margin: const EdgeInsets.only(bottom: 16),
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white.withOpacity(0.05),
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: Colors.white.withOpacity(0.05)),
          ),
          child: Row(
            children: [
              GestureDetector(
                onTap: () => ref.read(taskProvider.notifier).toggleTask(task.id),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 300),
                  width: 28,
                  height: 28,
                  decoration: BoxDecoration(
                    color: task.isCompleted ? Colors.green : Colors.transparent,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(
                      color: task.isCompleted ? Colors.green : Colors.white24,
                      width: 2,
                    ),
                  ),
                  child: task.isCompleted ? const Icon(Icons.check, color: Colors.white, size: 18) : null,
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
                        color: task.isCompleted ? Colors.white38 : Colors.white,
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        decoration: task.isCompleted ? TextDecoration.lineThrough : null,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                          decoration: BoxDecoration(
                            color: Colors.deepPurpleAccent.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            task.subject,
                            style: const TextStyle(color: Colors.deepPurpleAccent, fontSize: 10, fontWeight: FontWeight.bold),
                          ),
                        ),
                        if (task.time != null) ...[
                          const SizedBox(width: 8),
                          const Icon(Icons.access_time, color: Colors.white24, size: 12),
                          const SizedBox(width: 4),
                          Text(
                            task.time!.format(context),
                            style: const TextStyle(color: Colors.white38, fontSize: 10),
                          ),
                        ],
                      ],
                    ),
                  ],
                ),
              ),
              _PriorityIndicator(priority: task.priority),
            ],
          ),
        ),
      ),
    );
  }
}

class _PriorityIndicator extends StatelessWidget {
  final TaskPriority priority;
  const _PriorityIndicator({required this.priority});

  @override
  Widget build(BuildContext context) {
    Color color;
    switch (priority) {
      case TaskPriority.high: color = Colors.red; break;
      case TaskPriority.medium: color = Colors.orange; break;
      case TaskPriority.low: color = Colors.blue; break;
    }
    return Container(
      width: 4,
      height: 30,
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(2),
      ),
    );
  }
}

class _EmptyState extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.assignment_turned_in_outlined, size: 80, color: Colors.white.withOpacity(0.05)),
          const SizedBox(height: 16),
          const Text("No tasks for today", style: TextStyle(color: Colors.white38, fontSize: 16)),
          const SizedBox(height: 24),
          ElevatedButton.icon(
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.deepPurpleAccent,
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (context) => const AddEditTaskScreen()),
            ),
            icon: const Icon(Icons.add, color: Colors.white),
            label: const Text("Add Task", style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }
}

// --- Add / Edit Task Screen ---

class AddEditTaskScreen extends ConsumerStatefulWidget {
  final StudyTask? task;
  const AddEditTaskScreen({super.key, this.task});

  @override
  ConsumerState<AddEditTaskScreen> createState() => _AddEditTaskScreenState();
}

class _AddEditTaskScreenState extends ConsumerState<AddEditTaskScreen> {
  late TextEditingController _titleController;
  late String _selectedSubject;
  late DateTime _selectedDate;
  TimeOfDay? _selectedTime;
  late TaskPriority _selectedPriority;

  final List<String> _subjects = ['Quantum Physics', 'Advanced Calculus', 'Organic Chemistry', 'General'];

  @override
  void initState() {
    super.initState();
    _titleController = TextEditingController(text: widget.task?.title ?? '');
    _selectedSubject = widget.task?.subject ?? _subjects[0];
    _selectedDate = widget.task?.date ?? DateTime.now();
    _selectedTime = widget.task?.time;
    _selectedPriority = widget.task?.priority ?? TaskPriority.medium;
  }

  void _saveTask() {
    if (_titleController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Title cannot be empty")),
      );
      return;
    }

    final task = StudyTask(
      id: widget.task?.id ?? const Uuid().v4(),
      title: _titleController.text,
      subject: _selectedSubject,
      date: _selectedDate,
      time: _selectedTime,
      priority: _selectedPriority,
      isCompleted: widget.task?.isCompleted ?? false,
    );

    if (widget.task == null) {
      ref.read(taskProvider.notifier).addTask(task);
    } else {
      ref.read(taskProvider.notifier).updateTask(task);
    }

    Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0A0A0B),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: Text(widget.task == null ? "New Task" : "Edit Task", style: const TextStyle(color: Colors.white)),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text("TASK TITLE", style: TextStyle(color: Colors.white38, fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
            const SizedBox(height: 12),
            TextField(
              controller: _titleController,
              style: const TextStyle(color: Colors.white, fontSize: 18),
              decoration: InputDecoration(
                hintText: "e.g. Physics – Motion",
                hintStyle: const TextStyle(color: Colors.white12),
                filled: true,
                fillColor: Colors.white.withOpacity(0.05),
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: BorderSide.none),
              ),
            ),
            const SizedBox(height: 32),
            
            const Text("SUBJECT", style: TextStyle(color: Colors.white38, fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.05),
                borderRadius: BorderRadius.circular(16),
              ),
              child: DropdownButtonHideUnderline(
                child: DropdownButton<String>(
                  value: _selectedSubject,
                  isExpanded: true,
                  dropdownColor: const Color(0xFF1A1A1C),
                  items: _subjects.map((s) => DropdownMenuItem(value: s, child: Text(s))).toList(),
                  onChanged: (val) => setState(() => _selectedSubject = val!),
                ),
              ),
            ),
            const SizedBox(height: 32),

            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text("DATE", style: TextStyle(color: Colors.white38, fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
                      const SizedBox(height: 12),
                      InkWell(
                        onTap: () async {
                          final date = await showDatePicker(
                            context: context,
                            initialDate: _selectedDate,
                            firstDate: DateTime.now().subtract(const Duration(days: 365)),
                            lastDate: DateTime.now().add(const Duration(days: 365)),
                          );
                          if (date != null) setState(() => _selectedDate = date);
                        },
                        child: Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(color: Colors.white.withOpacity(0.05), borderRadius: BorderRadius.circular(16)),
                          child: Row(
                            children: [
                              const Icon(Icons.calendar_today, color: Colors.deepPurpleAccent, size: 18),
                              const SizedBox(width: 12),
                              Text(DateFormat('MMM dd, yyyy').format(_selectedDate)),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text("TIME (OPTIONAL)", style: TextStyle(color: Colors.white38, fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
                      const SizedBox(height: 12),
                      InkWell(
                        onTap: () async {
                          final time = await showTimePicker(context: context, initialTime: _selectedTime ?? TimeOfDay.now());
                          if (time != null) setState(() => _selectedTime = time);
                        },
                        child: Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(color: Colors.white.withOpacity(0.05), borderRadius: BorderRadius.circular(16)),
                          child: Row(
                            children: [
                              const Icon(Icons.access_time, color: Colors.deepPurpleAccent, size: 18),
                              const SizedBox(width: 12),
                              Text(_selectedTime?.format(context) ?? "--:--"),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 32),

            const Text("PRIORITY", style: TextStyle(color: Colors.white38, fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
            const SizedBox(height: 12),
            Row(
              children: TaskPriority.values.map((p) {
                final isSelected = _selectedPriority == p;
                Color color;
                switch (p) {
                  case TaskPriority.low: color = Colors.blue; break;
                  case TaskPriority.medium: color = Colors.orange; break;
                  case TaskPriority.high: color = Colors.red; break;
                }
                return Expanded(
                  child: GestureDetector(
                    onTap: () => setState(() => _selectedPriority = p),
                    child: Container(
                      margin: const EdgeInsets.symmetric(horizontal: 4),
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      decoration: BoxDecoration(
                        color: isSelected ? color.withOpacity(0.2) : Colors.white.withOpacity(0.05),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: isSelected ? color : Colors.transparent),
                      ),
                      child: Center(
                        child: Text(
                          p.name.toUpperCase(),
                          style: TextStyle(color: isSelected ? color : Colors.white38, fontSize: 10, fontWeight: FontWeight.bold),
                        ),
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 48),

            SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.deepPurpleAccent,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                  elevation: 10,
                  shadowColor: Colors.deepPurpleAccent.withOpacity(0.5),
                ),
                onPressed: _saveTask,
                child: const Text("Save Task", style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
