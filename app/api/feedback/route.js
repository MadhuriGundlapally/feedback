import { promises as fs } from 'fs';
import path from 'path';

const dataFilePath = path.join(process.cwd(), 'app/api/feedback/feedback.json');

async function readFeedback() {
  try {
    const data = await fs.readFile(dataFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

async function writeFeedback(feedback) {
  await fs.writeFile(dataFilePath, JSON.stringify(feedback, null, 2));
}

export async function GET() {
  const feedback = await readFeedback();
  const sorted = feedback.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return Response.json(sorted);
}

export async function POST(request) {
  const { name, message } = await request.json();

  if (!name || name.trim().length === 0) {
    return Response.json({ error: 'Name is required' }, { status: 400 });
  }
  if (!message || message.length < 10 || message.length > 200) {
    return Response.json({ error: 'Message must be 10–200 characters' }, { status: 400 });
  }

  const existing = await readFeedback();
  const isDuplicate = existing.some(
    item => item.name === name.trim() && item.message === message.trim()
  );
  if (isDuplicate) {
    return Response.json({ error: 'Duplicate feedback not allowed' }, { status: 409 });
  }

  const newFeedback = {
    id: Date.now(),
    name: name.trim(),
    message: message.trim(),
    timestamp: new Date().toISOString(),
  };
  existing.push(newFeedback);
  await writeFeedback(existing);

  return Response.json(newFeedback, { status: 201 });
}