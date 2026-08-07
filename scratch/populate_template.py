import shutil
import docx

# Create a backup of the original template file
shutil.copyfile("Curriculum Innovation Planning Template - Lecturers.docx", "Curriculum Innovation Planning Template - Lecturers - Backup.docx")

doc = docx.Document("Curriculum Innovation Planning Template - Lecturers.docx")

# Helper function to safely set cell text
def set_cell(table, r, c, text):
    cell = table.cell(r, c)
    # If the cell has paragraphs, write to the first one. Otherwise, add a paragraph.
    if cell.paragraphs:
        p = cell.paragraphs[0]
        p.text = text
    else:
        p = cell.add_paragraph(text)

# ----------------- TABLE 0: Basic Information -----------------
t0 = doc.tables[0]
set_cell(t0, 0, 1, "Computer Science")
set_cell(t0, 1, 1, "Computer Science Facilitator")
set_cell(t0, 2, 1, "Class XI (11th Standard)")
set_cell(t0, 3, 1, "Chapter 9: Lists")

# ----------------- TABLE 1: Purpose & Questions -----------------
t1 = doc.tables[1]
set_cell(t1, 0, 1, "To enable students to understand, create, manipulate, and apply mutable sequences (lists) in Python to solve programmatic and real-world problems.")
set_cell(t1, 1, 1, "How can students effectively utilize mutable sequence data types (lists) to organize, process, and manipulate collections of data in python programs?")
set_cell(t1, 2, 1, "Lists are a fundamental built-in data structure in Python that allows storing collections of items. Mutability makes lists distinct from strings and tuples, and understanding how to manipulate lists is a core competency required for solving complex tasks and understanding memory management in Python.")
set_cell(t1, 3, 1, "1. Differentiating between list operations that modify the list in-place (e.g. append, sort) versus those that return a new list.\n2. Avoiding index errors (especially with nested lists and slicing ranges).\n3. Grasping list mutability and the concept of shallow vs deep copying.")
set_cell(t1, 4, 1, "1. Students will confidently initialize, traverse, and modify lists without indexing errors.\n2. Students will select and apply appropriate built-in list methods to solve various programming problems.\n3. Students will be able to explain mutability and write functions that modify list arguments in-place.")

# ----------------- TABLE 2: Learning Outcome -----------------
t2 = doc.tables[2]
set_cell(t2, 0, 1, "1. Definition and characteristics of Python lists (mutable, ordered, heterogeneous sequences).\n2. Syntax and semantics of indexing, slicing, concatenation (+), repetition (*), and membership (in, not in) operators.\n3. Differentiating built-in list methods: len(), list(), append(), extend(), insert(), count(), index(), remove(), pop(), clear(), reverse(), sort(), sorted(), min(), max(), sum().\n4. Concept of nested lists and reference aliasing / copying lists.")
set_cell(t2, 1, 1, "1. Construct, initialize, and traverse lists using loop structures (index-based and element-based).\n2. Write python code using slicing to extract subsets or reverse lists.\n3. Employ built-in list methods and functions to add, insert, remove, sort, and process elements.\n4. Design and debug functions that accept lists as arguments and manipulate elements in-place.\n5. Access and edit elements in nested list structures (multi-dimensional arrays).")

# ----------------- TABLE 3: Implementation Summary -----------------
t3 = doc.tables[3]
# Competency-Based Task
set_cell(t3, 1, 1, "Yes")
set_cell(t3, 1, 2, "Students designed a 'Student Grade Management System' where they stored, appended, removed, and sorted grade data using list operations.")
# Active Learning Strategy
set_cell(t3, 2, 1, "Yes")
set_cell(t3, 2, 2, "Used 'Think-Pair-Share' for list slicing puzzles and 'Parsons Puzzles' where students rearranged shuffled lines of code to implement list reversal logic.")
# Formative Assessment
set_cell(t3, 3, 1, "Yes")
set_cell(t3, 3, 2, "Administered a dry-run worksheet on nested lists and a live-coding exit ticket to write a script that swaps alternate elements of a user-input list.")

# ----------------- TABLE 4: Competency Achievement -----------------
t4 = doc.tables[4]
t4_data = [
    (
        "Demonstrate understanding of list mutability and element access.",
        "Analytical thinking regarding memory storage and indexing.",
        "Dry-run code exercises where list references are copied and elements are modified. Students trace changes.",
        "Worksheet answers showing correct tracing of aliased list modifications."
    ),
    (
        "Apply list slicing to extract sub-lists and reverse lists.",
        "Problem-solving and sequence slicing logic.",
        "'Slicing Jeopardy' game where students write the slice syntax for various subset extractions under time pressure.",
        "Accurate answers submitted on the digital quiz platform (Kahoot/Quizziz)."
    ),
    (
        "Use built-in list methods to insert, append, sort, and remove items.",
        "Implementation skill of library function APIs.",
        "Build a simple 'Shopping Cart' simulator that allows adding, inserting at index, sorting alphabetically, and popping items.",
        "A working Python script demonstrating appropriate usage of append(), insert(), sort(), and pop()."
    ),
    (
        "Traverse and access elements in multi-dimensional nested lists.",
        "Spatial and structural reasoning in nested models.",
        "Coordinate grid exercise: Accessing student data stored in a nested list structure representing a matrix.",
        "Code output displaying targeted elements correctly using syntax like matrix[i][j]."
    ),
    (
        "Pass lists as function arguments and implement in-place modifications.",
        "Modular programming and understanding pass-by-reference concepts.",
        "Write a Python function 'swap_halves(lst)' that swaps the first half of a list with the second half.",
        "GitHub/LMS submission of modular, clean code that modifies lists inside functions and passes assertions."
    )
]
for idx, data in enumerate(t4_data):
    row_idx = idx + 1
    set_cell(t4, row_idx, 0, data[0])
    set_cell(t4, row_idx, 1, data[1])
    set_cell(t4, row_idx, 2, data[2])
    set_cell(t4, row_idx, 3, data[3])

# ----------------- TABLE 5: Active Learning Activities Conducted -----------------
t5 = doc.tables[5]
t5_data = [
    (
        "9.1 & 9.2: Introduction to List & List Operations",
        "Concept Testing (Peer Instruction)",
        "Students vote on conceptual questions about concatenation (+) vs repetition (*) and list vs string differences, then discuss and defend their answers in pairs.",
        "Clear understanding of list initialization, mutability, and operators."
    ),
    (
        "9.3: Traversing a List",
        "Live Coding & Predict-the-Output",
        "The teacher writes list traversal loops using for/while loops, intentionally introducing index errors. Students find and correct errors in real-time on their systems.",
        "Ability to write error-free list loops using both element iteration and index range iteration."
    ),
    (
        "9.4: List Methods and Functions",
        "Debugging Challenge (Bug Hunt)",
        "Students are given code snippets where list methods are used incorrectly (e.g. y = x.sort(), using append() when extend() is needed). They find and fix the bugs.",
        "Accurate usage of built-in list methods and understanding their return values (especially None)."
    ),
    (
        "9.5 & 9.6: Nested Lists & Copying",
        "Visual Tracing (Whiteboard Modeling)",
        "Students sketch memory references (boxes and arrows) showing what happens during copying (y = x vs y = list(x) vs deepcopy) and trace changes when modifying nested lists.",
        "Conceptual clarity on object references, aliasing, and how copying nested elements works."
    ),
    (
        "9.7 & 9.8: List as Function Arguments & Manipulation",
        "Pair Programming (Driver/Navigator)",
        "Students work in pairs to write a list manipulation program (e.g., swapping adjacent elements, shifting elements). One student directs the logic, and the other writes code.",
        "Practical skill in writing algorithms for list manipulation and passing lists to modular functions."
    )
]
for idx, data in enumerate(t5_data):
    row_idx = idx + 1
    set_cell(t5, row_idx, 0, data[0])
    set_cell(t5, row_idx, 1, data[1])
    set_cell(t5, row_idx, 2, data[2])
    set_cell(t5, row_idx, 3, data[3])

# ----------------- TABLE 6: Formative Assessment Evidence -----------------
t6 = doc.tables[6]
# Entry Quiz
set_cell(t6, 1, 1, "Assess understanding of basic looping constructs, variable assignments, and prior sequence concepts (like strings).")
set_cell(t6, 1, 2, "85% of students recalled indexing correctly, but 40% struggled to distinguish string immutability from list mutability.")
# Observation
set_cell(t6, 2, 1, "Monitor logical development and syntax usage during hands-on lab exercises and pair coding sessions.")
set_cell(t6, 2, 2, "Students frequently attempt to use append() to add multiple elements, resulting in nested lists instead of a single flat list (needing extend()).")
# Oral Questioning
set_cell(t6, 3, 1, "Validate immediate conceptual grasp of in-place list methods vs functions returning new lists.")
set_cell(t6, 3, 2, "About half the class incorrectly expected list.sort() to return a new list that could be printed directly. Immediate clarification resolved this.")
# Worksheet
set_cell(t6, 4, 1, "Evaluate theoretical knowledge of complex slicing, nested lists, and manual dry-running of list manipulation algorithms.")
set_cell(t6, 4, 2, "High accuracy in standard slicing; minor errors in double negative indexing within nested lists (e.g., lst[-1][-2]).")
# Exit Ticket
set_cell(t6, 5, 1, "Check if each student can write a single line of code to solve a specific list operation before leaving.")
set_cell(t6, 5, 2, "90% of students successfully wrote code for list element checks or reversals; 10% had minor syntax or bracket placement errors.")

# ----------------- TABLE 7: Student Performance Summary -----------------
t7 = doc.tables[7]
set_cell(t7, 1, 1, "12")
set_cell(t7, 2, 1, "24")
set_cell(t7, 3, 1, "6")
set_cell(t7, 4, 1, "3")
set_cell(t7, 5, 0, "Additional support needed - Extra practice sheets on nested indexing and 1-on-1 hands-on debugging sessions during lab hours for the 3 students needing additional support.")

# ----------------- TABLE 8: Challenges Faced -----------------
t8 = doc.tables[8]
t8_data = [
    (
        "Students confuse list aliasing (y = x) with copying (y = x.copy() or list(x)), leading to unexpected side-effects in original lists.",
        "Demonstrated the memory layouts and object references visually using PyTutor (pythontutor.com) and tracing variable IDs using id() in Python shell."
    ),
    (
        "Difficulty understanding in-place operations (like list.sort() returning None) vs operations that return new list values (like sorted(list)).",
        "Conducted a 'None vs Value' coding lab where students printed results of list methods directly and created a comparison table on their cheat sheet."
    ),
    (
        "IndexOutOfRange errors occurring when deleting elements dynamically from a list during traversal in a loop.",
        "Taught strategies for safe removal, including traversing the list in reverse order (using range(len(lst)-1, -1, -1)) or filtering elements into a new list."
    ),
    (
        "Resolving index syntax in nested lists, especially with positive and negative mix indexing (e.g. lst[-1][0]).",
        "Designed cell-coordinate maps for nested lists on whiteboards, asking students to identify indexes for specific elements step-by-step."
    )
]
for idx, data in enumerate(t8_data):
    row_idx = idx + 1
    set_cell(t8, row_idx, 0, data[0])
    set_cell(t8, row_idx, 1, data[1])

# ----------------- TABLE 9: Reflection -----------------
t9 = doc.tables[9]
set_cell(t9, 0, 1, "1. Active visual tracing on whiteboards dramatically reduced index-out-of-range errors.\n2. Gamified slicing quizzes (Slicing Jeopardy) made a dry syntax topic engaging and highly retentive.\n3. Pair programming encouraged peer debugging and teamwork.")
set_cell(t9, 1, 1, "1. Students need more exposure to writing algorithms from scratch rather than just using built-in functions.\n2. More lab hours are required for students to practice complex nested list operations.")
set_cell(t9, 2, 1, "1. Introduce list comprehensions earlier as a clean way of writing loops.\n2. Develop self-paced coding assignments with immediate feedback using online grading platforms.\n3. Increase the number of small coding challenges in everyday classes.")

# ----------------- TABLE 10: Recommendations -----------------
t10 = doc.tables[10]
set_cell(t10, 0, 1, "1. Integrated Development Environment (IDE) like Thonny or IDLE.\n2. Visual aid slides explaining shallow vs deep copy references.\n3. Question banks containing past board examination questions on Python Lists.")
set_cell(t10, 1, 1, "1. Collaborative sessions with peer facilitators to share best practices in Python pedagogy.\n2. Specialized training on implementing automated assessment tools for python programming labs.")
set_cell(t10, 2, 1, "1. Group assignments could be introduced for small-scale projects like a mini-inventory list or text-based games.\n2. Incorporate Python programming challenges in PU college tech-fests to boost student confidence.")

# ----------------- PARAGRAPHS: Positive Observations & Suggestions -----------------
p_idx_pos = -1
p_idx_sug = -1

for i, p in enumerate(doc.paragraphs):
    text = p.text.strip()
    if text == "Positive observations":
        p_idx_pos = i
    elif text == "Suggestions from students":
        p_idx_sug = i

p_pos_texts = [
    "1. Students highly appreciated the live coding sessions and the interactive visual tracing exercises.",
    "2. The Think-Pair-Share activity on list slicing made students collaborate and discuss edge cases enthusiastically.",
    "3. Lab worksheets with real-world scenarios (like student marks or shopping carts) made the topic feel practical.",
    "4. Immediate debugging feedback helped build confidence among students who usually struggle with syntax.",
    "5. Peer teaching was observed during pair programming, with stronger students helping peers grasp index offsets."
]

p_sug_texts = [
    "1. Students requested a cheat sheet for all built-in list methods and their arguments for quick reference.",
    "2. Many students suggested having more practice time allocated for writing search algorithms in lists.",
    "3. Some students recommended including visual animation videos to explain list copying and references.",
    "4. A few students suggested introducing list comprehensions earlier as they liked the clean single-line syntax.",
    "5. Request for more quizzes instead of written homework to keep the assessments interactive."
]

if p_idx_pos != -1:
    for k in range(5):
        doc.paragraphs[p_idx_pos + 1 + k].text = p_pos_texts[k]

if p_idx_sug != -1:
    for k in range(5):
        doc.paragraphs[p_idx_sug + 1 + k].text = p_sug_texts[k]

# Save the updated document
doc.save("Curriculum Innovation Planning Template - Lecturers.docx")
print("Successfully filled and saved the Word Document!")
