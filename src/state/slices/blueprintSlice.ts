import { createSeededList } from '../seededList';
import { Project } from '../types';
import { initialProjects } from '../hardcoded-data/blueprint';

export const blueprintState$ = createSeededList<Project>('blueprintState', initialProjects);
