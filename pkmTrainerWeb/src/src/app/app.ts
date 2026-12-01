import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Box } from '../components/box/box';
import { TrainerCard } from '../components/trainer-card/trainer-card';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Box, TrainerCard],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
