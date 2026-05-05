import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { DndContext, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// --- Sub-componente: Card Individual ---
const TaskCard = ({ id, content }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 100 : 1,
    opacity: isDragging ? 0.6 : 1,
    backgroundColor: '#161618',
    color: '#f8f9fa',
    border: '1px solid #343a40',
    borderRadius: '8px',
    marginBottom: '10px',
    cursor: 'grab'
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="p-3 shadow-sm task-card">
      {content}
    </div>
  );
};

// --- Componente Principal ---
export default function App() {
  const [tasks, setTasks] = useState([
    { id: '1', content: 'Task 1' },
    { id: '2', content: 'Task 2' },
    { id: '3', content: 'Task 3' },
  ]);

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      setTasks((items) => {
        const oldIndex = items.findIndex((t) => t.id === active.id);
        const newIndex = items.findIndex((t) => t.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  return (
    <div style={{ backgroundColor: '#0a0a0b', minHeight: '100vh', color: 'white' }}>
      <div className="container py-5">
        <header className="mb-5">
          <h1 className="display-6 fw-bold">Speed Kanban ⚡</h1>
          <p className="text-muted">Bootstrap + React (Foco em Performance e UX)</p>
        </header>

        <div className="row">
          <div className="col-md-4">
            <div className="p-3 rounded bg-dark border border-secondary">
              <h6 className="text-uppercase mb-4 fw-bold text-secondary">To Do</h6>
              
              <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
                <SortableContext items={tasks} strategy={verticalListSortingStrategy}>
                  {tasks.map((task) => (
                    <TaskCard key={task.id} id={task.id} content={task.content} />
                  ))}
                </SortableContext>
              </DndContext>
            </div>
          </div>

          <div className="col-md-4">
            <div className="p-3 rounded bg-warning border border-secondary">
              <h6 className="text-uppercase mb-4 fw-bold text-secondary">Doing</h6>
              
              <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
                <SortableContext items={tasks} strategy={verticalListSortingStrategy}>
                  {tasks.map((task) => (
                    <TaskCard key={task.id} id={task.id} content={task.content} />
                  ))}
                </SortableContext>
              </DndContext>
            </div>
          </div>

          <div className="col-md-4">
            <div className="p-3 rounded bg-danger border border-secondary">
              <h6 className="text-uppercase mb-4 fw-bold text-secondary">Done</h6>
              
              <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
                <SortableContext items={tasks} strategy={verticalListSortingStrategy}>
                  {tasks.map((task) => (
                    <TaskCard key={task.id} id={task.id} content={task.content} />
                  ))}
                </SortableContext>
              </DndContext>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}