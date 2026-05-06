import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { usePage } from '@inertiajs/react';
import {
    DndContext, PointerSensor, useSensor,
    useSensors, useDroppable, DragOverlay, pointerWithin,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, rectSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// --- Sub-componente: Card Individual ---
const TaskCard = ({ id, content, details, responsible, dueDate, isExpanded, onToggle }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition: isDragging ? 'none' : 'transform 200ms ease',
        zIndex: isDragging ? 1000 : 1,
        opacity: isDragging ? 0.8 : 1,
        backgroundColor: '#161618',
        color: '#f8f9fa',
        border: '1px solid #343a40',
        borderRadius: '8px',
        cursor: 'grab',
        userSelect: !isExpanded ? 'none' : 'text',
    };

    return (
        <div ref={setNodeRef} style={style} className="p-3 mb-2 rounded shadow-sm text-white">
            <div {...attributes} {...listeners} className="fw-bold mb-1" style={{ fontSize: '0.9rem' }}>
                {content}
            </div>

            <div onClick={() => onToggle(id)} style={{ cursor: 'pointer', fontSize: '0.75rem' }} className="text-primary mt-2">
                {isExpanded ? '▲ Recolher' : '▼ Ver detalhes'}
            </div>

            {isExpanded && (
                <div className="mt-3 pt-2 border-top border-secondary text-secondary" style={{ fontSize: '0.85rem' }}>
                    {details || "Sem descrição"}
                    <br />
                    {responsible || "Sem responsável"}
                    <br />
                    {dueDate || "Sem data prevista"}
                </div>

            )}
        </div>
    );
};

const Column = ({ id, title, tasks, expandedTaskId, setExpandedTaskId }) => {
    const { setNodeRef, isOver } = useDroppable({
        id,
    });

    return (
        <div className="col-md-4 mb-4">
            <div ref={setNodeRef} className="p-3 rounded bg-dark border border-secondary" style={{ minHeight: '400px', transition: 'all 0.2s ease' }}>
                <h6 className="text-uppercase mb-4 fw-bold text-secondary">{title}</h6>
                <SortableContext items={tasks.map(t => t.id)} strategy={rectSortingStrategy}>
                    {tasks.map((task) => (
                        <TaskCard
                            key={task.id}
                            id={task.id}
                            content={task.content}
                            details={task.details}
                            responsible={task.responsible}
                            dueDate={task.dueDate}
                            isExpanded={expandedTaskId === task.id}
                            onToggle={(id) => setExpandedTaskId(expandedTaskId === id ? null : id)}
                        />
                    ))}
                </SortableContext>
            </div>
        </div>
    );
};

// --- Componente Principal ---
export default function Kanban() {
    const { auth } = usePage().props;
    const [activeTask, setActiveTask] = useState(null);
    const [expandedTaskId, setExpandedTaskId] = useState(null);
    const [tasks, setTasks] = useState([
        { id: '1', content: 'Task 1', status: 'todo', details: 'Detalhes da task 1', responsible: 'Heitor', dueDate: '10/06/2026' },
        { id: '2', content: 'Task 2', status: 'doing', details: 'Detalhes da task 2', responsible: 'Heitor', dueDate: '10/06/2026' },
        { id: '3', content: 'Task 3', status: 'done', details: 'Detalhes da task 3', responsible: 'Heitor', dueDate: '10/06/2026' },
    ]);

    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        setTasks((prev) => {
            const activeTask = prev.find(t => t.id === activeId);

            // verifica se o drop foi numa das colunas
            const isColumn = ['todo', 'doing', 'done'].includes(overId)

            let newStatus;

            if (isColumn) {
                newStatus = overId;
            } else {
                const overTask = prev.find(t => t.id === overId);
                newStatus = overTask?.status;
            }

            const updatedTasks = prev.map(t => t.id === activeId ? { ...t, status: newStatus } : t);

            // reordena so na mesma coluna
            const sameColumnTasks = updatedTasks.filter(t => t.status === newStatus);
            const oldIndex = sameColumnTasks.findIndex(t => t.id === activeId);
            const overIndex = sameColumnTasks.findIndex(t => t.id === overId);

            if (oldIndex !== -1 && overIndex !== -1) {
                const reordered = arrayMove(sameColumnTasks, oldIndex, overIndex);

                return updatedTasks.map(t =>
                    t.status === newStatus ? reordered.shift() : t
                );
            }

            return updatedTasks;
        });
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <div style={{ backgroundColor: '#0a0a0b', minHeight: '93vh' }}>
                <div className="container py-5">
                    <h1 className="text-white mb-2 fw-bold">Speed Kanban ⚡</h1>
                    <p className='lead text-white mb-5'>Perfect for managing your business</p>

                    <DndContext
                        sensors={sensors}
                        collisionDetection={pointerWithin}
                        onDragStart={({ active }) => {
                            const task = tasks.find(t => t.id === active.id);
                            setActiveTask(task);
                        }}
                        onDragEnd={(event) => {
                            handleDragEnd(event);
                            setActiveTask(null);
                        }}
                    >
                        <div className="row">
                            <Column
                                id="todo" title="To Do"
                                tasks={tasks.filter(t => t.status === 'todo')}
                                expandedTaskId={expandedTaskId} setExpandedTaskId={setExpandedTaskId}
                            />
                            <Column
                                id="doing" title="Doing"
                                tasks={tasks.filter(t => t.status === 'doing')}
                                expandedTaskId={expandedTaskId} setExpandedTaskId={setExpandedTaskId}
                            />
                            <Column
                                id="done" title="Done"
                                tasks={tasks.filter(t => t.status === 'done')}
                                expandedTaskId={expandedTaskId} setExpandedTaskId={setExpandedTaskId}
                            />
                        </div>

                        <DragOverlay>
                            {activeTask ? (
                                <div
                                    style={{
                                        padding: '12px',
                                        background: '#1e1e22',
                                        borderRadius: '8px',
                                        boxShadow: '0 15px 40px rgba(0,0,0,0.6)',
                                        width: '300px'
                                    }}
                                >
                                    {activeTask.content}
                                </div>
                            ) : null}
                        </DragOverlay>
                    </DndContext>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}