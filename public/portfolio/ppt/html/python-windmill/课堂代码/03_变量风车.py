# -*- coding: utf-8 -*-
import turtle
t = turtle.Turtle()
t.speed(0)
t.pensize(2)
sides = 6
length = 80
color = "blue"
repeats = 12
t.pencolor(color)
for i in range(repeats):
    for j in range(sides):
        t.forward(length)
        t.right(360 / sides)
    t.right(360 / repeats)
turtle.done()
